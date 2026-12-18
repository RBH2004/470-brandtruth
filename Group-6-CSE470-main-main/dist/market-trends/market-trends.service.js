var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PlanService } from '../brand-access/plan.service.js';
import { mean, round1 } from '../common/benchmark-rules.js';
import { toCsv } from '../common/csv.js';
import { distinctCount, suppressSmallGroup } from '../common/privacy-rules.js';
import { percentChange } from '../common/promotion-performance.js';
import { Category, Region } from '../entities/catalog.entities.js';
import { DemandEvent } from '../entities/intelligence.entities.js';
import { PriceObservation } from '../entities/price-observation.entity.js';
const DAY_MS = 24 * 60 * 60 * 1000;
let MarketTrendService = class MarketTrendService {
    events;
    observations;
    categories;
    regions;
    plans;
    constructor(events, observations, categories, regions, plans) {
        this.events = events;
        this.observations = observations;
        this.categories = categories;
        this.regions = regions;
        this.plans = plans;
    }
    async dashboard(_ctx, query, now = new Date()) {
        const { from, to, regionId, categoryId, regionName } = await this.resolveFilters(query, now);
        const [events, observations, categories] = await Promise.all([this.loadEvents(from, to, regionId, categoryId), this.loadObservations(from, to, regionId, categoryId), this.categories.find({ order: { name: 'ASC' } })]);
        const rows = categories
            .filter((c) => !categoryId || c.id === categoryId)
            .map((category) => {
            const catEvents = events.filter((e) => e.categoryId === category.id);
            const customers = distinctCount(catEvents.map((e) => e.actorKey));
            const count = (type) => suppressSmallGroup(catEvents.filter((e) => e.type === type).length, customers).value;
            const movement = this.priceMovement(observations.filter((o) => o.categoryId === category.id), from, to);
            return {
                categoryId: category.id,
                category: category.name,
                priceChangePercent: movement.change,
                variantsCompared: movement.variants,
                searches: count('search'),
                productViews: count('product_view'),
                watchlistAdds: count('watchlist_add'),
                alertTriggers: count('alert_trigger'),
                customers: suppressSmallGroup(customers, customers).value,
                suppressed: customers < 5,
            };
        });
        return {
            filters: { from: from.toISOString().slice(0, 10), to: to.toISOString().slice(0, 10), region: regionName ?? 'all', category: query.category ?? 'all' },
            options: { regions: (await this.regions.find({ order: { name: 'ASC' } })).map((r) => r.name), categories: categories.map((c) => c.name) },
            totals: this.totals(events),
            weekly: this.weekly(events, observations, from, to),
            categories: rows,
            privacyNote: 'Numbers that cover fewer than 5 distinct customers are hidden ("suppressed").',
        };
    }
    async exportCsv(ctx, query) {
        await this.plans.useExport(ctx.brandId, ctx.userId, 'market-trends');
        const data = await this.dashboard(ctx, query);
        const show = (v) => (v === null ? 'suppressed' : v);
        return toCsv(['category', 'price_change_percent', 'searches', 'product_views', 'watchlist_adds', 'alert_triggers', 'distinct_customers', 'from', 'to', 'region'], data.categories.map((r) => [r.category, r.priceChangePercent ?? '', show(r.searches), show(r.productViews), show(r.watchlistAdds), show(r.alertTriggers), show(r.customers), data.filters.from, data.filters.to, data.filters.region]));
    }
    async resolveFilters(query, now) {
        const to = query.to ? new Date(`${query.to.slice(0, 10)}T23:59:59.999Z`) : now;
        const from = query.from ? new Date(`${query.from.slice(0, 10)}T00:00:00.000Z`) : new Date(to.getTime() - 90 * DAY_MS);
        if (from >= to)
            throw new BadRequestException('"From" must be before "to".');
        if (to.getTime() - from.getTime() > 366 * DAY_MS)
            throw new BadRequestException('Choose a period of at most one year.');
        let regionId;
        let regionName;
        if (query.region && query.region !== 'all') {
            const region = await this.regions.findOneBy({ name: query.region });
            if (!region)
                throw new BadRequestException(`Unknown region "${query.region}".`);
            regionId = region.id;
            regionName = region.name;
        }
        let categoryId;
        if (query.category && query.category !== 'all') {
            const category = await this.categories.findOneBy({ name: query.category });
            if (!category)
                throw new BadRequestException(`Unknown category "${query.category}".`);
            categoryId = category.id;
        }
        return { from, to, regionId, categoryId, regionName };
    }
    async loadEvents(from, to, regionId, categoryId) {
        const qb = this.events
            .createQueryBuilder('e')
            .select(['e.type', 'e.categoryId', 'e.actorKey', 'e.createdAt'])
            .where('e.createdAt BETWEEN :from AND :to', { from, to });
        if (regionId)
            qb.andWhere('e.regionId = :regionId', { regionId });
        if (categoryId)
            qb.andWhere('e.categoryId = :categoryId', { categoryId });
        return qb.getMany();
    }
    async loadObservations(from, to, regionId, categoryId) {
        const qb = this.observations
            .createQueryBuilder('o')
            .innerJoin('o.listing', 'listing')
            .innerJoin('listing.variant', 'variant')
            .innerJoin('variant.product', 'product')
            .innerJoin('listing.store', 'store')
            .select(['o.price AS price', 'o.observedAt AS observedAt', 'variant.id AS variantId', 'product.categoryId AS categoryId'])
            .where('o.verified = :verified AND o.observedAt BETWEEN :from AND :to', { verified: true, from, to });
        if (regionId)
            qb.andWhere('store.regionId = :regionId', { regionId });
        if (categoryId)
            qb.andWhere('product.categoryId = :categoryId', { categoryId });
        const raw = await qb.getRawMany();
        return raw.map((r) => ({ price: Number(r.price), observedAt: new Date(r.observedAt), variantId: Number(r.variantId), categoryId: Number(r.categoryId) }));
    }
    priceMovement(obs, from, to) {
        const firstEnd = from.getTime() + 7 * DAY_MS;
        const lastStart = to.getTime() - 7 * DAY_MS;
        const byVariant = new Map();
        for (const o of obs) {
            const entry = byVariant.get(o.variantId) ?? { first: [], last: [] };
            if (o.observedAt.getTime() < firstEnd)
                entry.first.push(o.price);
            if (o.observedAt.getTime() >= lastStart)
                entry.last.push(o.price);
            byVariant.set(o.variantId, entry);
        }
        const changes = [...byVariant.values()].filter((v) => v.first.length && v.last.length).map((v) => percentChange(mean(v.first), mean(v.last)));
        return { change: changes.length ? round1(mean(changes)) : null, variants: changes.length };
    }
    totals(events) {
        const customers = distinctCount(events.map((e) => e.actorKey));
        const count = (type) => suppressSmallGroup(events.filter((e) => e.type === type).length, customers).value;
        return { searches: count('search'), productViews: count('product_view'), watchlistAdds: count('watchlist_add'), alertTriggers: count('alert_trigger'), customers: suppressSmallGroup(customers, customers).value };
    }
    weekly(events, obs, from, to) {
        const weeks = [];
        const baseByVariant = new Map();
        for (let start = from.getTime(); start < to.getTime(); start += 7 * DAY_MS) {
            const end = start + 7 * DAY_MS;
            const inWeek = (x) => {
                const t = (x.createdAt ?? x.observedAt).getTime();
                return t >= start && t < end;
            };
            const weekEvents = events.filter(inWeek);
            const customers = distinctCount(weekEvents.map((e) => e.actorKey));
            const count = (type) => suppressSmallGroup(weekEvents.filter((e) => e.type === type).length, customers).value;
            const weekObs = obs.filter(inWeek);
            const avgByVariant = new Map();
            weekObs.forEach((o) => avgByVariant.set(o.variantId, [...(avgByVariant.get(o.variantId) ?? []), o.price]));
            const ratios = [];
            for (const [variantId, prices] of avgByVariant) {
                const avg = mean(prices);
                if (!baseByVariant.has(variantId))
                    baseByVariant.set(variantId, avg);
                ratios.push((avg / baseByVariant.get(variantId)) * 100);
            }
            weeks.push({
                weekStart: new Date(start).toISOString().slice(0, 10),
                searches: count('search'),
                productViews: count('product_view'),
                watchlistAdds: count('watchlist_add'),
                alertTriggers: count('alert_trigger'),
                suppressed: customers < 5,
                priceIndex: ratios.length ? round1(mean(ratios)) : null,
            });
        }
        return weeks;
    }
};
MarketTrendService = __decorate([
    Injectable(),
    __param(0, InjectRepository(DemandEvent)),
    __param(1, InjectRepository(PriceObservation)),
    __param(2, InjectRepository(Category)),
    __param(3, InjectRepository(Region)),
    __metadata("design:paramtypes", [Repository,
        Repository,
        Repository,
        Repository,
        PlanService])
], MarketTrendService);
export { MarketTrendService };
//# sourceMappingURL=market-trends.service.js.map