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
var WatchlistAlertService_1;
import { BadRequestException, Injectable, Logger, NotFoundException, Optional } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { businessRules } from '../common/rules.config.js';
import { WatchlistService } from '../common/watchlist.service.js';
import { Listing, Product } from '../entities/catalog.entities.js';
import { WatchlistAlert } from '../entities/engagement.entities.js';
import { DemandEventService } from '../analytics/demand-event.service.js';
import { NotificationService } from '../notification/notification.service.js';
let WatchlistAlertService = WatchlistAlertService_1 = class WatchlistAlertService {
    alerts;
    products;
    listings;
    rule;
    notifications;
    demand;
    logger = new Logger(WatchlistAlertService_1.name);
    constructor(alerts, products, listings, rule, notifications, demand) {
        this.alerts = alerts;
        this.products = products;
        this.listings = listings;
        this.rule = rule;
        this.notifications = notifications;
        this.demand = demand;
    }
    async list(userId) {
        const rows = await this.alerts.find({ where: { userId }, relations: { product: true }, order: { createdAt: 'DESC' } });
        const prices = await this.lowestVerifiedPrices(rows.map((a) => a.productId));
        return rows.map((alert) => ({
            id: alert.id,
            productId: alert.productId,
            productName: alert.product.name,
            productSlug: alert.product.slug,
            targetPrice: alert.targetPrice,
            percentageDrop: alert.percentageDrop,
            baselinePrice: alert.baselinePrice,
            threshold: this.rule.threshold(alert),
            currentVerifiedPrice: prices.get(alert.productId) ?? null,
            triggered: alert.triggered,
            active: alert.active,
            status: !alert.active ? 'Paused' : alert.triggered ? 'Triggered' : 'Armed',
            lastTriggeredAt: alert.lastTriggeredAt,
            lastCheckedAt: alert.lastCheckedAt,
        }));
    }
    async create(userId, dto) {
        this.requireExactlyOneThreshold(dto.targetPrice, dto.percentageDrop);
        const product = await this.products.findOneBy({ id: dto.productId });
        if (!product)
            throw new NotFoundException('Product not found.');
        const baselinePrice = (await this.lowestVerifiedPrices([dto.productId])).get(dto.productId) ?? null;
        if (dto.percentageDrop !== undefined && baselinePrice === null) {
            throw new BadRequestException('This product has no verified price yet, so a percentage alert has nothing to start from. Use a target price.');
        }
        const alert = await this.alerts.save(this.alerts.create({
            userId,
            productId: dto.productId,
            targetPrice: dto.targetPrice ?? null,
            percentageDrop: dto.percentageDrop ?? null,
            baselinePrice,
            triggered: false,
            active: true,
        }));
        await this.demand?.record('watchlist_add', { userId }, { productId: product.id, categoryId: product.categoryId });
        return { success: true, alert };
    }
    async update(userId, id, dto) {
        const alert = await this.alerts.findOneBy({ id, userId });
        if (!alert)
            throw new NotFoundException('Alert not found.');
        if (dto.targetPrice !== undefined || dto.percentageDrop !== undefined) {
            this.requireExactlyOneThreshold(dto.targetPrice, dto.percentageDrop);
            alert.targetPrice = dto.targetPrice ?? null;
            alert.percentageDrop = dto.percentageDrop ?? null;
            alert.baselinePrice = (await this.lowestVerifiedPrices([alert.productId])).get(alert.productId) ?? alert.baselinePrice;
            alert.triggered = false;
        }
        if (dto.active !== undefined)
            alert.active = dto.active;
        await this.alerts.save(alert);
        return { success: true, alert };
    }
    async remove(userId, id) {
        const result = await this.alerts.delete({ id, userId });
        if (!result.affected)
            throw new NotFoundException('Alert not found.');
        return { success: true, message: 'Alert removed' };
    }
    async scheduledCheck() {
        const result = await this.checkAll();
        if (result.fired || result.rearmed)
            this.logger.log(`Watchlist check: ${JSON.stringify(result)}`);
    }
    async checkAll(now = new Date()) {
        const active = await this.alerts.find({ where: { active: true }, relations: { product: true } });
        const prices = await this.lowestVerifiedPrices([...new Set(active.map((a) => a.productId))]);
        let fired = 0;
        let rearmed = 0;
        for (const alert of active) {
            const price = prices.get(alert.productId) ?? null;
            const decision = this.rule.decide(alert, price);
            alert.lastCheckedAt = now;
            alert.lastCheckedPrice = price;
            if (decision === 'fire') {
                alert.triggered = true;
                alert.lastTriggeredAt = now;
                fired += 1;
                await this.demand?.record('alert_trigger', { userId: alert.userId }, { productId: alert.productId, categoryId: alert.product.categoryId });
                await this.notifications.notify(alert.userId, 'price_alert', `Price drop: ${alert.product.name}`, `${alert.product.name} now has a verified price of ৳${price} (your alert: ৳${this.rule.threshold(alert)}).`);
            }
            else if (decision === 'rearm') {
                alert.triggered = false;
                rearmed += 1;
            }
        }
        await this.alerts.save(active);
        return { checked: active.length, fired, rearmed, at: now.toISOString() };
    }
    async lowestVerifiedPrices(productIds) {
        const map = new Map();
        if (productIds.length === 0)
            return map;
        const rows = await this.listings.find({ where: { lastVerified: true, variant: { productId: In(productIds) } }, relations: { variant: true } });
        for (const listing of rows) {
            if (listing.currentPrice === null)
                continue;
            const current = map.get(listing.variant.productId);
            if (current === undefined || listing.currentPrice < current)
                map.set(listing.variant.productId, listing.currentPrice);
        }
        return map;
    }
    requireExactlyOneThreshold(targetPrice, percentageDrop) {
        if ((targetPrice === undefined) === (percentageDrop === undefined)) {
            throw new BadRequestException('Give either a target price or a percentage drop (exactly one).');
        }
    }
};
__decorate([
    Cron(`0 */${businessRules.alertCheckMinutes} * * * *`, { name: 'watchlist-alerts' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], WatchlistAlertService.prototype, "scheduledCheck", null);
WatchlistAlertService = WatchlistAlertService_1 = __decorate([
    Injectable(),
    __param(0, InjectRepository(WatchlistAlert)),
    __param(1, InjectRepository(Product)),
    __param(2, InjectRepository(Listing)),
    __param(5, Optional()),
    __metadata("design:paramtypes", [Repository,
        Repository,
        Repository,
        WatchlistService,
        NotificationService,
        DemandEventService])
], WatchlistAlertService);
export { WatchlistAlertService };
//# sourceMappingURL=watchlist-alert.service.js.map