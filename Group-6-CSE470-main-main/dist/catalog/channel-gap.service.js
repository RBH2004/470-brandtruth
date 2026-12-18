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
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, MoreThanOrEqual, Repository } from 'typeorm';
import { PriceNormalizationService } from '../common/price-normalization.service.js';
import { channelGaps } from '../common/reconciliation.js';
import { businessRules } from '../common/rules.config.js';
import { Product } from '../entities/catalog.entities.js';
import { PriceObservation } from '../entities/price-observation.entity.js';
const DAY_MS = 24 * 60 * 60 * 1000;
let ChannelGapService = class ChannelGapService {
    products;
    observations;
    normalization;
    constructor(products, observations, normalization) {
        this.products = products;
        this.observations = observations;
        this.normalization = normalization;
    }
    normalize(dto) {
        try {
            return this.normalization.normalizeOffer(dto);
        }
        catch (error) {
            throw new BadRequestException(error.message);
        }
    }
    async forProduct(slug, days = businessRules.channelGapWindowDays) {
        const product = await this.products.findOne({ where: { slug }, relations: { variants: { unit: true } } });
        if (!product)
            throw new NotFoundException('Product not found.');
        const since = new Date(Date.now() - days * DAY_MS);
        const variantIds = product.variants.map((v) => v.id);
        const rows = variantIds.length
            ? await this.observations.find({
                where: { verified: true, observedAt: MoreThanOrEqual(since), listing: { variantId: In(variantIds) } },
                relations: { listing: { store: { channel: true, region: true } } },
                order: { observedAt: 'DESC' },
            })
            : [];
        const relevant = rows.filter((row) => variantIds.includes(row.listing.variantId));
        const variants = product.variants.map((variant) => {
            const newestPerListing = new Map();
            for (const row of relevant) {
                if (row.listing.variantId === variant.id && !newestPerListing.has(row.listingId))
                    newestPerListing.set(row.listingId, row);
            }
            const stores = [...newestPerListing.values()].map((row) => {
                const store = row.listing.store;
                const deliveryFee = store.channel.kind === 'online' ? Number(store.deliveryFee ?? 0) : 0;
                return {
                    store: store.name,
                    channel: store.channel.name,
                    channelKind: store.channel.kind,
                    region: store.region.name,
                    shelfPrice: row.price,
                    deliveryFee,
                    effectivePrice: Math.round((row.price + deliveryFee) * 100) / 100,
                    observedAt: row.observedAt,
                };
            });
            const points = stores.map((s) => ({ price: s.effectivePrice, channelKind: s.channelKind, region: s.region }));
            return { variantId: variant.id, label: variant.label, unit: variant.unit?.code ?? null, stores, ...channelGaps(points) };
        });
        return {
            product: { id: product.id, name: product.name, slug: product.slug },
            windowDays: days,
            method: 'Each store’s newest verified price in the window. Online prices include the store’s delivery fee. Gap = in-store median in the region − online median (online stores deliver nationwide).',
            variants,
        };
    }
};
ChannelGapService = __decorate([
    Injectable(),
    __param(0, InjectRepository(Product)),
    __param(1, InjectRepository(PriceObservation)),
    __metadata("design:paramtypes", [Repository,
        Repository,
        PriceNormalizationService])
], ChannelGapService);
export { ChannelGapService };
//# sourceMappingURL=channel-gap.service.js.map