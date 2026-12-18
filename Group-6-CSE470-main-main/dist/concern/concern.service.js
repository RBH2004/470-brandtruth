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
var ConcernService_1;
import { BadRequestException, ForbiddenException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { LessThanOrEqual, Repository } from 'typeorm';
import { canTransition, maskedCustomerLabel, shouldEscalate, stripPii } from '../common/engagement-rules.js';
import { businessRules } from '../common/rules.config.js';
import { Product } from '../entities/catalog.entities.js';
import { Concern, ConcernMessage, ConcernStatus } from '../entities/engagement.entities.js';
import { User, UserRole } from '../entities/user.entity.js';
import { NotificationService } from '../notification/notification.service.js';
import { SentimentClient } from '../review/sentiment.client.js';
const DAY_MS = 24 * 60 * 60 * 1000;
let ConcernService = ConcernService_1 = class ConcernService {
    concerns;
    messages;
    products;
    users;
    notifications;
    ml;
    logger = new Logger(ConcernService_1.name);
    constructor(concerns, messages, products, users, notifications, ml) {
        this.concerns = concerns;
        this.messages = messages;
        this.products = products;
        this.users = users;
        this.notifications = notifications;
        this.ml = ml;
    }
    async create(user, dto) {
        if (!(await this.products.existsBy({ id: dto.productId })))
            throw new NotFoundException('Product not found.');
        const [label] = await this.ml.classify([dto.message.trim()]);
        const concern = await this.concerns.save(this.concerns.create({ userId: user.id, productId: dto.productId, type: dto.type, message: dto.message.trim(), sentiment: label.label, sentimentSource: label.source }));
        await this.messages.save(this.messages.create({ concernId: concern.id, authorId: user.id, authorLabel: 'Customer', body: concern.message }));
        return { success: true, concern: { id: concern.id, status: concern.status } };
    }
    async list(user, status) {
        const side = this.sideOf(user);
        const qb = this.concerns
            .createQueryBuilder('concern')
            .innerJoinAndSelect('concern.product', 'product')
            .innerJoinAndSelect('product.brand', 'brand')
            .leftJoinAndSelect('concern.user', 'user')
            .orderBy('concern.createdAt', 'DESC');
        if (side === 'customer')
            qb.andWhere('concern.userId = :userId', { userId: user.id });
        if (side === 'brand')
            qb.andWhere('product.brandId = :brandId', { brandId: await this.brandIdOf(user) });
        if (status)
            qb.andWhere('concern.status = :status', { status });
        const rows = await qb.getMany();
        return rows.map((concern) => this.toView(concern, side));
    }
    async thread(user, id) {
        const concern = await this.loadAccessible(user, id);
        const side = this.sideOf(user);
        const messages = await this.messages.find({ where: { concernId: id }, order: { createdAt: 'ASC' } });
        return {
            concern: this.toView(concern, side),
            messages: messages.map((m) => ({
                id: m.id,
                author: m.authorLabel === 'Customer' && side !== 'customer' ? maskedCustomerLabel(concern.id) : m.authorLabel,
                body: side === 'brand' && m.authorLabel === 'Customer' ? stripPii(m.body) : m.body,
                time: m.createdAt,
            })),
        };
    }
    async reply(user, id, dto) {
        const concern = await this.loadAccessible(user, id);
        if (concern.status === ConcernStatus.Resolved)
            throw new BadRequestException('This concern is resolved and closed.');
        const side = this.sideOf(user);
        if (user.role === UserRole.BrandAnalyst)
            throw new ForbiddenException('Brand Analysts have read-only access. Ask your Brand Admin to reply.');
        const label = side === 'brand' ? 'Brand Representative' : side === 'moderator' ? 'BrandTruth Moderator' : 'Customer';
        await this.messages.save(this.messages.create({ concernId: id, authorId: user.id, authorLabel: label, body: dto.body.trim() }));
        if (side !== 'customer' && canTransition(concern.status, 'Responded', side)) {
            concern.status = ConcernStatus.Responded;
        }
        if (side === 'brand' && !concern.firstBrandReplyAt)
            concern.firstBrandReplyAt = new Date();
        await this.concerns.save(concern);
        if (side !== 'customer') {
            await this.notifications.notify(concern.userId, 'concern', `Reply on your concern #${concern.id}`, `${label}: ${dto.body.trim().slice(0, 300)}`);
        }
        return { success: true, status: concern.status };
    }
    async resolve(user, id) {
        const concern = await this.loadAccessible(user, id);
        const side = this.sideOf(user);
        if (!canTransition(concern.status, 'Resolved', side)) {
            throw new ForbiddenException(side === 'brand' ? 'Only the customer or a moderator can resolve a concern.' : `A ${concern.status} concern cannot be resolved.`);
        }
        concern.status = ConcernStatus.Resolved;
        concern.resolvedAt = new Date();
        await this.concerns.save(concern);
        return { success: true, status: concern.status };
    }
    async rate(user, id, dto) {
        const concern = await this.concerns.findOneBy({ id });
        if (!concern || concern.userId !== user.id)
            throw new NotFoundException('Concern not found.');
        if (!concern.firstBrandReplyAt)
            throw new BadRequestException('You can rate the brand once it has replied.');
        concern.replyRating = dto.rating;
        await this.concerns.save(concern);
        return { success: true, replyRating: concern.replyRating };
    }
    async scheduledEscalation() {
        const result = await this.escalateOverdue();
        if (result.escalated)
            this.logger.log(`Escalated ${result.escalated} concern(s).`);
    }
    async escalateOverdue(now = new Date()) {
        const cutoff = new Date(now.getTime() - businessRules.escalationDays * DAY_MS);
        const candidates = await this.concerns.find({ where: { status: ConcernStatus.Open, createdAt: LessThanOrEqual(cutoff) } });
        const overdue = candidates.filter((c) => shouldEscalate({ status: c.status, createdAt: c.createdAt }, now));
        for (const concern of overdue) {
            concern.status = ConcernStatus.Escalated;
            concern.escalatedAt = now;
            await this.concerns.save(concern);
            await this.messages.save(this.messages.create({ concernId: concern.id, authorId: null, authorLabel: 'BrandTruth Moderator', body: `No brand reply within ${businessRules.escalationDays} days. Escalated to the moderation team.` }));
            await this.notifications.notify(concern.userId, 'concern', `Concern #${concern.id} escalated`, 'The brand did not reply in time, so a BrandTruth moderator will follow up.');
        }
        return { escalated: overdue.length, at: now.toISOString() };
    }
    sideOf(user) {
        if (user.role === UserRole.BrandAdmin || user.role === UserRole.BrandAnalyst)
            return 'brand';
        if (user.role === UserRole.Moderator || user.role === UserRole.Admin)
            return 'moderator';
        return 'customer';
    }
    async brandIdOf(user) {
        const fresh = await this.users.findOneBy({ id: user.id });
        if (!fresh?.brandId)
            throw new ForbiddenException('This brand account is not linked to a brand yet.');
        return fresh.brandId;
    }
    async loadAccessible(user, id) {
        const concern = await this.concerns.findOne({ where: { id }, relations: { product: { brand: true }, user: true } });
        if (!concern)
            throw new NotFoundException('Concern not found.');
        const side = this.sideOf(user);
        if (side === 'customer' && concern.userId !== user.id)
            throw new NotFoundException('Concern not found.');
        if (side === 'brand' && concern.product.brandId !== (await this.brandIdOf(user)))
            throw new NotFoundException('Concern not found.');
        return concern;
    }
    toView(concern, side) {
        const overdueAt = new Date(concern.createdAt.getTime() + businessRules.escalationDays * DAY_MS);
        return {
            id: concern.id,
            customerLabel: side === 'customer' ? 'You' : maskedCustomerLabel(concern.id),
            customerName: side === 'moderator' ? concern.user?.name ?? null : undefined,
            productId: concern.productId,
            productName: concern.product?.name,
            brand: concern.product?.brand?.name,
            type: concern.type,
            message: side === 'brand' ? stripPii(concern.message) : concern.message,
            status: concern.status,
            replyRating: concern.replyRating,
            createdAt: concern.createdAt,
            escalatedAt: concern.escalatedAt,
            escalatesAt: concern.status === ConcernStatus.Open ? overdueAt : null,
        };
    }
};
__decorate([
    Cron(CronExpression.EVERY_HOUR, { name: 'concern-escalation' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ConcernService.prototype, "scheduledEscalation", null);
ConcernService = ConcernService_1 = __decorate([
    Injectable(),
    __param(0, InjectRepository(Concern)),
    __param(1, InjectRepository(ConcernMessage)),
    __param(2, InjectRepository(Product)),
    __param(3, InjectRepository(User)),
    __metadata("design:paramtypes", [Repository,
        Repository,
        Repository,
        Repository,
        NotificationService,
        SentimentClient])
], ConcernService);
export { ConcernService };
//# sourceMappingURL=concern.service.js.map