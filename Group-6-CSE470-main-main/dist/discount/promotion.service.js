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
import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { LessThanOrEqual, MoreThanOrEqual, Repository } from 'typeorm';
import { CatalogService } from '../catalog/catalog.service.js';
import { DiscountCheckService } from '../common/discount-check.service.js';
import { businessRules } from '../common/rules.config.js';
import { Listing } from '../entities/catalog.entities.js';
import { Promotion } from '../entities/promotion.entity.js';
import { User, UserRole } from '../entities/user.entity.js';
const DAY_MS = 24 * 60 * 60 * 1000;
let PromotionService = class PromotionService {
    promotions;
    listings;
    users;
    catalog;
    rule;
    constructor(promotions, listings, users, catalog, rule) {
        this.promotions = promotions;
        this.listings = listings;
        this.users = users;
        this.catalog = catalog;
        this.rule = rule;
    }
    async list(activeOnly = true, now = new Date()) {
        const rows = await this.promotions.find({
            where: activeOnly ? { startsAt: LessThanOrEqual(now), endsAt: MoreThanOrEqual(now) } : {},
            relations: { listing: { store: true, variant: { product: true } } },
            order: { startsAt: 'DESC' },
        });
        return Promise.all(rows.map((promotion) => this.withVerdict(promotion)));
    }
    async check(id) {
        const promotion = await this.promotions.findOne({ where: { id }, relations: { listing: { store: true, variant: { product: true } } } });
        if (!promotion)
            throw new NotFoundException('Promotion not found.');
        return this.withVerdict(promotion);
    }
    async create(user, dto) {
        if (dto.promoPrice >= dto.claimedOriginalPrice)
            throw new BadRequestException('The sale price must be lower than the "was" price.');
        const startsAt = dto.startsAt ? new Date(dto.startsAt) : new Date();
        const endsAt = new Date(dto.endsAt);
        if (endsAt <= startsAt)
            throw new BadRequestException('The promotion must end after it starts.');
        const listing = await this.listings.findOne({ where: { id: dto.listingId }, relations: { variant: { product: true } } });
        if (!listing)
            throw new NotFoundException('Listing not found.');
        if (user.role === UserRole.BrandAdmin) {
            const fresh = await this.users.findOneBy({ id: user.id });
            if (!fresh?.brandId || fresh.brandId !== listing.variant.product.brandId)
                throw new ForbiddenException('Brand accounts can only add promotions for their own products.');
        }
        const saved = await this.promotions.save(this.promotions.create({ listingId: listing.id, title: dto.title.trim(), claimedOriginalPrice: dto.claimedOriginalPrice, promoPrice: dto.promoPrice, startsAt, endsAt, createdById: user.id }));
        return this.check(saved.id);
    }
    async withVerdict(promotion) {
        const start = promotion.startsAt;
        const from = new Date(start.getTime() - businessRules.inflationWindowDays * DAY_MS);
        const history = await this.catalog.getVerifiedHistoryBetween(promotion.listing.variantId, from, start);
        const result = this.rule.evaluate(promotion.claimedOriginalPrice, promotion.promoPrice, history, start);
        return {
            id: promotion.id,
            title: promotion.title,
            productId: promotion.listing.variant.productId,
            productName: promotion.listing.variant.product.name,
            productSlug: promotion.listing.variant.product.slug,
            variant: promotion.listing.variant.label,
            store: promotion.listing.store.name,
            claimedOriginalPrice: promotion.claimedOriginalPrice,
            promoPrice: promotion.promoPrice,
            startsAt: promotion.startsAt,
            endsAt: promotion.endsAt,
            ...result,
        };
    }
};
PromotionService = __decorate([
    Injectable(),
    __param(0, InjectRepository(Promotion)),
    __param(1, InjectRepository(Listing)),
    __param(2, InjectRepository(User)),
    __metadata("design:paramtypes", [Repository,
        Repository,
        Repository,
        CatalogService,
        DiscountCheckService])
], PromotionService);
export { PromotionService };
//# sourceMappingURL=promotion.service.js.map