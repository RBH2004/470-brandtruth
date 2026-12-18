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
import { BadRequestException, Injectable, NotFoundException, Optional } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, MoreThanOrEqual, Repository } from 'typeorm';
import { DemandEventService } from '../analytics/demand-event.service.js';
import { isStale } from '../common/price-analytics.js';
import { PriceNormalizationService } from '../common/price-normalization.service.js';
import { businessRules } from '../common/rules.config.js';
import { Brand, Category, Channel, Product, Region } from '../entities/catalog.entities.js';
import { PriceObservation } from '../entities/price-observation.entity.js';
const DAY_MS = 24 * 60 * 60 * 1000;
let CatalogService = class CatalogService {
    products;
    observations;
    categories;
    brands;
    channels;
    regions;
    normalization;
    demand;
    constructor(products, observations, categories, brands, channels, regions, normalization, demand) {
        this.products = products;
        this.observations = observations;
        this.categories = categories;
        this.brands = brands;
        this.channels = channels;
        this.regions = regions;
        this.normalization = normalization;
        this.demand = demand;
    }
    async search(filter = {}, actor) {
        const qb = this.products
            .createQueryBuilder('product')
            .innerJoinAndSelect('product.brand', 'brand')
            .innerJoinAndSelect('product.category', 'category')
            .leftJoinAndSelect('product.variants', 'variant')
            .leftJoinAndSelect('variant.unit', 'unit')
            .leftJoinAndSelect('variant.listings', 'listing')
            .leftJoinAndSelect('listing.store', 'store')
            .leftJoinAndSelect('store.channel', 'channel')
            .leftJoinAndSelect('store.region', 'region');
        const query = filter.q?.trim().toLowerCase();
        if (query) {
            qb.andWhere('(LOWER(product.name) LIKE :q OR LOWER(brand.name) LIKE :q OR LOWER(category.name) LIKE :q)', { q: `%${query}%` });
        }
        if (filter.category && filter.category !== 'all')
            qb.andWhere('category.name = :category', { category: filter.category });
        if (filter.brand && filter.brand !== 'all')
            qb.andWhere('brand.name = :brand', { brand: filter.brand });
        const rowFilter = (row) => (!filter.channel || filter.channel === 'all' || row.channel === filter.channel) &&
            (!filter.region || filter.region === 'all' || row.region === filter.region) &&
            (!filter.verifiedOnly || row.verified);
        const listingFilterActive = Boolean((filter.channel && filter.channel !== 'all') || (filter.region && filter.region !== 'all') || filter.verifiedOnly);
        const priceFilterActive = filter.minPrice !== undefined || filter.maxPrice !== undefined;
        const inPriceRange = (price) => (filter.minPrice === undefined || price >= filter.minPrice) && (filter.maxPrice === undefined || price <= filter.maxPrice);
        let results = (await qb.getMany())
            .map((product) => this.toSummary(product, rowFilter))
            .filter((summary) => !listingFilterActive || summary.prices.length > 0)
            .filter((summary) => !priceFilterActive || (summary.prices.length > 0 && inPriceRange(summary.currentPrice)));
        results = this.sortResults(results, filter.sort ?? 'unit');
        if (actor && (query || (filter.category && filter.category !== 'all')))
            await this.recordSearch(filter, results, actor);
        return results.slice(0, businessRules.maxSearchResults);
    }
    async recordSearch(filter, results, actor) {
        if (!this.demand)
            return;
        const category = filter.category && filter.category !== 'all' ? await this.categories.findOneBy({ name: filter.category }) : results[0] ? await this.categories.findOneBy({ name: results[0].category }) : null;
        const region = filter.region && filter.region !== 'all' ? await this.regions.findOneBy({ name: filter.region }) : null;
        await this.demand.record('search', actor, { categoryId: category?.id ?? null, regionId: region?.id ?? null, query: filter.q ?? filter.category ?? null });
    }
    sortResults(results, sort) {
        const key = (p) => (sort === 'unit' ? (p.bestPerUnit ?? Number.POSITIVE_INFINITY) : p.prices.length ? p.currentPrice : Number.POSITIVE_INFINITY);
        return [...results].sort((a, b) => (sort === 'name' ? a.name.localeCompare(b.name) : key(a) - key(b) || a.name.localeCompare(b.name)));
    }
    async getProductDetail(slug) {
        return this.toDetail(await this.findBySlug(slug));
    }
    toDetail(product) {
        const summary = this.toSummary(product);
        const verified = summary.prices.filter((p) => p.verified).map((p) => p.price);
        return {
            product: summary,
            low: verified.length ? Math.min(...verified) : null,
            high: verified.length ? Math.max(...verified) : null,
            average: verified.length ? Math.round(verified.reduce((sum, p) => sum + p, 0) / verified.length) : null,
            priceRows: summary.prices,
        };
    }
    async findBySlug(slug) {
        const product = await this.products.findOne({
            where: { slug },
            relations: { brand: true, category: true, variants: { unit: true, listings: { store: { channel: true, region: true } } } },
        });
        if (!product)
            throw new NotFoundException(`No product with slug "${slug}".`);
        return product;
    }
    async resolveVariant(productId, variantId) {
        const product = await this.products.findOne({ where: { id: productId }, relations: { variants: true } });
        if (!product)
            throw new NotFoundException(`No product with id ${productId}.`);
        const variants = [...product.variants].sort((a, b) => a.id - b.id);
        const variant = variantId ? variants.find((v) => v.id === variantId) : variants[0];
        if (!variant)
            throw new BadRequestException(variantId ? `Variant ${variantId} does not belong to this product.` : 'This product has no variants.');
        return { id: variant.id, label: variant.label };
    }
    async getPriceHistory(productId, days, verifiedOnly = false, variantId) {
        const rows = await this.observations.find({
            where: {
                observedAt: MoreThanOrEqual(new Date(Date.now() - days * DAY_MS)),
                listing: { variant: variantId ? { id: variantId, productId } : { productId } },
                ...(verifiedOnly ? { verified: true } : {}),
            },
            relations: { listing: { store: { channel: true }, variant: true } },
            order: { observedAt: 'ASC' },
        });
        return rows.map((obs) => ({
            price: obs.price,
            date: obs.observedAt.toISOString(),
            store: obs.listing.store.name,
            channel: obs.listing.store.channel.name,
            variant: obs.listing.variant.label,
            verified: obs.verified,
        }));
    }
    async getVerifiedHistoryBetween(variantId, from, to) {
        const rows = await this.observations.find({
            where: { observedAt: Between(from, to), verified: true, listing: { variantId } },
            relations: { listing: { store: { channel: true } } },
            order: { observedAt: 'ASC' },
        });
        return rows.map((obs) => ({
            price: obs.price,
            date: obs.observedAt.toISOString(),
            store: obs.listing.store.name,
            channel: obs.listing.store.channel.name,
            verified: obs.verified,
        }));
    }
    async getFilters() {
        const [categories, brands, channels, regions] = await Promise.all([
            this.categories.find({ order: { name: 'ASC' } }),
            this.brands.find({ order: { name: 'ASC' } }),
            this.channels.find({ order: { name: 'ASC' } }),
            this.regions.find({ order: { name: 'ASC' } }),
        ]);
        return {
            categories: categories.map((c) => c.name),
            brands: brands.map((b) => b.name),
            channels: channels.map((c) => c.name),
            regions: regions.map((r) => r.name),
            sorts: ['unit', 'price', 'name'],
        };
    }
    toSummary(product, rowFilter = () => true) {
        const now = new Date();
        const prices = (product.variants ?? [])
            .flatMap((variant) => (variant.listings ?? [])
            .filter((listing) => listing.currentPrice !== null)
            .map((listing) => {
            const price = listing.currentPrice;
            const unit = this.normalization.perUnitPrice(price, variant.quantity, variant.unit?.code ?? 'pcs');
            return {
                listingId: listing.id,
                variantId: variant.id,
                variant: variant.label,
                store: listing.store.name,
                storeId: listing.storeId,
                channel: listing.store.channel.name,
                region: listing.store.region?.name ?? '',
                price,
                perUnit: unit?.perUnit ?? null,
                perUnitLabel: unit?.perUnitLabel ?? null,
                date: listing.lastObservedAt ? new Date(listing.lastObservedAt).toISOString().slice(0, 10) : '',
                verified: listing.lastVerified,
                brandDeclared: listing.lastSource === 'brand',
                stale: isStale(listing.store.channel.kind, listing.lastObservedAt ? new Date(listing.lastObservedAt) : null, now),
            };
        }))
            .filter(rowFilter)
            .sort((a, b) => (a.perUnit ?? a.price) - (b.perUnit ?? b.price));
        const verifiedRows = prices.filter((p) => p.verified);
        const best = (verifiedRows.length ? verifiedRows : prices)[0];
        const sameVariant = best ? prices.filter((p) => p.variantId === best.variantId) : [];
        return {
            id: product.id,
            slug: product.slug,
            name: product.name,
            brand: product.brand.name,
            category: product.category.name,
            channel: best?.channel ?? '',
            store: best?.store ?? '',
            unit: product.variants?.[0]?.unit?.code ?? 'pcs',
            bestVariant: best?.variant ?? '',
            currentPrice: best?.price ?? 0,
            originalPrice: sameVariant.length ? Math.max(...sameVariant.map((p) => p.price)) : 0,
            bestPerUnit: best?.perUnit ?? null,
            perUnitLabel: best?.perUnitLabel ?? null,
            verified: verifiedRows.length > 0,
            variants: (product.variants ?? []).map((v) => ({ id: v.id, label: v.label })),
            prices,
        };
    }
};
CatalogService = __decorate([
    Injectable(),
    __param(0, InjectRepository(Product)),
    __param(1, InjectRepository(PriceObservation)),
    __param(2, InjectRepository(Category)),
    __param(3, InjectRepository(Brand)),
    __param(4, InjectRepository(Channel)),
    __param(5, InjectRepository(Region)),
    __param(7, Optional()),
    __metadata("design:paramtypes", [Repository,
        Repository,
        Repository,
        Repository,
        Repository,
        Repository,
        PriceNormalizationService,
        DemandEventService])
], CatalogService);
export { CatalogService };
//# sourceMappingURL=catalog.service.js.map