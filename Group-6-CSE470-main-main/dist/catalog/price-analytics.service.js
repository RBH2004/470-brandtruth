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
import { BadRequestException, Injectable, Optional } from '@nestjs/common';
import { DemandEventService } from '../analytics/demand-event.service.js';
import { buyTiming, priceStats } from '../common/price-analytics.js';
import { businessRules } from '../common/rules.config.js';
import { CatalogService } from './catalog.service.js';
let PriceAnalyticsService = class PriceAnalyticsService {
    catalog;
    demand;
    constructor(catalog, demand) {
        this.catalog = catalog;
        this.demand = demand;
    }
    async getHistory(slug, days = businessRules.buyTimingWindowDays, variantId) {
        const product = await this.catalog.findBySlug(slug);
        const variants = [...(product.variants ?? [])].sort((a, b) => a.id - b.id);
        if (variants.length === 0)
            throw new BadRequestException('This product has no variants.');
        const variant = variantId ? variants.find((v) => v.id === variantId) : variants[0];
        if (!variant)
            throw new BadRequestException(`Variant ${variantId} does not belong to this product.`);
        const chartPoints = await this.catalog.getPriceHistory(product.id, days, true, variant.id);
        const byChannel = new Map();
        for (const point of chartPoints)
            byChannel.set(point.channel, [...(byChannel.get(point.channel) ?? []), point.price]);
        const channels = [...byChannel.entries()].map(([channel, prices]) => ({ channel, ...priceStats(prices) }));
        return {
            product: { id: product.id, slug: product.slug, name: product.name, brand: product.brand.name },
            variant: { id: variant.id, label: variant.label },
            variants: variants.map((v) => ({ id: v.id, label: v.label })),
            windowDays: days,
            points: chartPoints.map((p) => ({ date: p.date, price: p.price, store: p.store, channel: p.channel })),
            overall: priceStats(chartPoints.map((p) => p.price)),
            channels,
            enoughData: chartPoints.length >= businessRules.minObservationsForStats,
            buyTiming: await this.buyTimingFor(product.id, variant),
        };
    }
    async getProductPage(slug, actor) {
        const product = await this.catalog.findBySlug(slug);
        if (actor)
            await this.demand?.record('product_view', actor, { productId: product.id, categoryId: product.categoryId });
        const detail = this.catalog.toDetail(product);
        const firstVariant = [...product.variants].sort((a, b) => a.id - b.id)[0];
        return { ...detail, buyTiming: firstVariant ? await this.buyTimingFor(product.id, firstVariant) : null };
    }
    async buyTimingFor(productId, variant) {
        const window = businessRules.buyTimingWindowDays;
        const history = await this.catalog.getPriceHistory(productId, window, true, variant.id);
        const currentVerified = (variant.listings ?? []).filter((l) => l.lastVerified && l.currentPrice !== null).map((l) => l.currentPrice);
        const current = currentVerified.length ? Math.min(...currentVerified) : null;
        return buyTiming(history.map((h) => h.price), current, window);
    }
};
PriceAnalyticsService = __decorate([
    Injectable(),
    __param(1, Optional()),
    __metadata("design:paramtypes", [CatalogService,
        DemandEventService])
], PriceAnalyticsService);
export { PriceAnalyticsService };
//# sourceMappingURL=price-analytics.service.js.map