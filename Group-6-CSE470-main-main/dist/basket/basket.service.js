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
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { DataSource, In, Repository } from 'typeorm';
import { BasketOptimizerService } from '../common/basket.service.js';
import { Listing, ProductVariant } from '../entities/catalog.entities.js';
import { Basket, BasketItem } from '../entities/engagement.entities.js';
let BasketService = class BasketService {
    dataSource;
    baskets;
    variants;
    listings;
    optimizer;
    constructor(dataSource, baskets, variants, listings, optimizer) {
        this.dataSource = dataSource;
        this.baskets = baskets;
        this.variants = variants;
        this.listings = listings;
        this.optimizer = optimizer;
    }
    async list(userId) {
        const rows = await this.baskets.find({ where: { userId }, relations: { items: true }, order: { updatedAt: 'DESC' } });
        return rows.map((b) => ({ id: b.id, name: b.name, itemCount: b.items.length, updatedAt: b.updatedAt }));
    }
    async create(userId, dto) {
        await this.requireVariants(dto.items);
        const basket = await this.baskets.save(this.baskets.create({ userId, name: dto.name.trim(), items: this.mergeItems(dto.items) }));
        return this.get(userId, basket.id);
    }
    async update(userId, id, dto) {
        await this.requireVariants(dto.items);
        await this.dataSource.transaction(async (manager) => {
            const basket = await manager.findOneBy(Basket, { id, userId });
            if (!basket)
                throw new NotFoundException('Basket not found.');
            basket.name = dto.name.trim();
            await manager.save(basket);
            await manager.delete(BasketItem, { basketId: id });
            await manager.save(this.mergeItems(dto.items).map((item) => manager.create(BasketItem, { ...item, basketId: id })));
        });
        return this.get(userId, id);
    }
    async remove(userId, id) {
        const result = await this.baskets.delete({ id, userId });
        if (!result.affected)
            throw new NotFoundException('Basket not found.');
        return { success: true };
    }
    async get(userId, id) {
        const basket = await this.baskets.findOne({ where: { id, userId }, relations: { items: true } });
        if (!basket)
            throw new NotFoundException('Basket not found.');
        return {
            id: basket.id,
            name: basket.name,
            items: basket.items.map((i) => ({ variantId: i.variantId, quantity: i.quantity })),
            result: await this.optimize(basket.items),
        };
    }
    async optimize(items) {
        return this.optimizer.optimize(await this.toOptimizerItems(this.mergeItems(items)));
    }
    async demo() {
        const variants = await this.variants.find({ relations: { listings: true }, order: { id: 'DESC' }, take: 40 });
        const picked = variants.filter((v) => v.listings.length >= 3).slice(0, 4);
        return this.optimize(picked.map((v, index) => ({ variantId: v.id, quantity: index + 1 })));
    }
    async toOptimizerItems(items) {
        if (items.length === 0)
            return [];
        const variants = await this.variants.find({ where: { id: In(items.map((i) => i.variantId)) }, relations: { product: true } });
        const listings = await this.listings.find({ where: { variantId: In(items.map((i) => i.variantId)) }, relations: { store: true } });
        return items.map((item) => {
            const variant = variants.find((v) => v.id === item.variantId);
            return {
                id: `variant-${item.variantId}`,
                name: variant ? `${variant.product.name} (${variant.label})` : `Variant ${item.variantId}`,
                quantity: item.quantity,
                offers: listings
                    .filter((l) => l.variantId === item.variantId && l.currentPrice !== null)
                    .map((l) => ({ store: l.store.name, price: l.currentPrice, deliveryFee: l.store.deliveryFee, verified: l.lastVerified })),
            };
        });
    }
    mergeItems(items) {
        const merged = new Map();
        for (const item of items)
            merged.set(item.variantId, (merged.get(item.variantId) ?? 0) + item.quantity);
        return [...merged.entries()].map(([variantId, quantity]) => ({ variantId, quantity }));
    }
    async requireVariants(items) {
        const ids = [...new Set(items.map((i) => i.variantId))];
        const found = await this.variants.countBy({ id: In(ids) });
        if (found !== ids.length)
            throw new BadRequestException('One or more products in the basket do not exist.');
    }
};
BasketService = __decorate([
    Injectable(),
    __param(0, InjectDataSource()),
    __param(1, InjectRepository(Basket)),
    __param(2, InjectRepository(ProductVariant)),
    __param(3, InjectRepository(Listing)),
    __metadata("design:paramtypes", [DataSource,
        Repository,
        Repository,
        Repository,
        BasketOptimizerService])
], BasketService);
export { BasketService };
//# sourceMappingURL=basket.service.js.map