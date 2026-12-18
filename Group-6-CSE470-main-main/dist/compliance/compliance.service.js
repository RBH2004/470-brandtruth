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
var ComplianceService_1;
import { BadRequestException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { canMoveViolation, checkMapRule, validateMapRule, violationGapPercent } from '../common/map-rules.js';
import { Listing, ProductVariant } from '../entities/catalog.entities.js';
import { MapRule, MapViolation, ViolationStatus } from '../entities/intelligence.entities.js';
import { User, UserRole } from '../entities/user.entity.js';
import { NotificationService } from '../notification/notification.service.js';
const OPEN = [ViolationStatus.New, ViolationStatus.Acknowledged];
let ComplianceService = ComplianceService_1 = class ComplianceService {
    rules;
    violations;
    variants;
    listings;
    users;
    notifications;
    logger = new Logger(ComplianceService_1.name);
    constructor(rules, violations, variants, listings, users, notifications) {
        this.rules = rules;
        this.violations = violations;
        this.variants = variants;
        this.listings = listings;
        this.users = users;
        this.notifications = notifications;
    }
    async listRules(ctx) {
        const variants = await this.variants.find({ where: { product: { brandId: ctx.brandId } }, relations: { product: true }, order: { productId: 'ASC', id: 'ASC' } });
        const rules = await this.rules.findBy({ brandId: ctx.brandId });
        const open = await this.violations.find({ where: { brandId: ctx.brandId, status: In(OPEN) } });
        return variants.map((v) => {
            const rule = rules.find((r) => r.variantId === v.id) ?? null;
            return {
                variantId: v.id,
                productName: v.product.name,
                variant: v.label,
                sku: v.sku,
                catalogMsrp: v.msrp,
                rule: rule && { id: rule.id, minAdvertisedPrice: rule.minAdvertisedPrice, msrp: rule.msrp, active: rule.active },
                openViolations: rule ? open.filter((o) => o.ruleId === rule.id).length : 0,
            };
        });
    }
    async upsertRule(ctx, variantId, dto) {
        const variant = await this.variants.findOne({ where: { id: variantId }, relations: { product: true } });
        if (!variant || variant.product.brandId !== ctx.brandId)
            throw new NotFoundException('Variant not found in your catalog.');
        const values = { minAdvertisedPrice: dto.minAdvertisedPrice ?? null, msrp: dto.msrp ?? null };
        const error = validateMapRule(values);
        if (error)
            throw new BadRequestException(error);
        const rule = (await this.rules.findOneBy({ variantId })) ?? this.rules.create({ brandId: ctx.brandId, variantId });
        Object.assign(rule, values, { active: dto.active ?? rule.active ?? true });
        await this.rules.save(rule);
        const scan = await this.scan(ctx.brandId);
        return { success: true, rule, scan };
    }
    async deleteRule(ctx, variantId) {
        const result = await this.rules.delete({ brandId: ctx.brandId, variantId });
        if (!result.affected)
            throw new NotFoundException('No rule for this variant.');
        return { success: true };
    }
    async scheduledScan() {
        const result = await this.scan();
        if (result.created)
            this.logger.log(`MAP scan: ${JSON.stringify(result)}`);
    }
    async scan(brandId, now = new Date()) {
        const rules = await this.rules.find({ where: { active: true, ...(brandId ? { brandId } : {}) } });
        let created = 0;
        let updated = 0;
        let cleared = 0;
        const newByBrand = new Map();
        for (const rule of rules) {
            const listings = await this.listings.find({ where: { variantId: rule.variantId, lastVerified: true } });
            const open = await this.violations.find({ where: { ruleId: rule.id, status: In(OPEN) } });
            const breakingKeys = new Set();
            for (const listing of listings) {
                if (listing.currentPrice === null || listing.lastSource === 'brand')
                    continue;
                const kind = checkMapRule(listing.currentPrice, rule);
                if (!kind)
                    continue;
                const key = `${listing.id}:${kind}`;
                breakingKeys.add(key);
                const threshold = kind === 'below_map' ? rule.minAdvertisedPrice : rule.msrp;
                const existing = open.find((v) => v.listingId === listing.id && v.kind === kind);
                if (existing) {
                    Object.assign(existing, { observedPrice: listing.currentPrice, threshold, lastSeenAt: now, stillBreaking: true });
                    await this.violations.save(existing);
                    updated += 1;
                }
                else {
                    await this.violations.save(this.violations.create({ brandId: rule.brandId, ruleId: rule.id, listingId: listing.id, kind, observedPrice: listing.currentPrice, threshold, firstSeenAt: now, lastSeenAt: now }));
                    created += 1;
                    newByBrand.set(rule.brandId, (newByBrand.get(rule.brandId) ?? 0) + 1);
                }
            }
            for (const violation of open) {
                if (!breakingKeys.has(`${violation.listingId}:${violation.kind}`) && violation.stillBreaking) {
                    violation.stillBreaking = false;
                    await this.violations.save(violation);
                    cleared += 1;
                }
            }
        }
        for (const [id, count] of newByBrand)
            await this.notifyTeam(id, count);
        return { rulesChecked: rules.length, created, updated, cleared, at: now.toISOString() };
    }
    async list(ctx, query) {
        const qb = this.violations
            .createQueryBuilder('v')
            .innerJoinAndSelect('v.rule', 'rule')
            .innerJoinAndSelect('v.listing', 'listing')
            .innerJoinAndSelect('listing.variant', 'variant')
            .innerJoinAndSelect('variant.product', 'product')
            .innerJoinAndSelect('listing.store', 'store')
            .innerJoinAndSelect('store.channel', 'channel')
            .innerJoinAndSelect('store.region', 'region')
            .where('v.brandId = :brandId', { brandId: ctx.brandId })
            .orderBy('v.lastSeenAt', 'DESC');
        if (query.status === 'open')
            qb.andWhere('v.status IN (:...open)', { open: OPEN });
        else if (query.status)
            qb.andWhere('v.status = :status', { status: query.status });
        if (query.channel && query.channel !== 'all')
            qb.andWhere('channel.name = :channel', { channel: query.channel });
        if (query.region && query.region !== 'all')
            qb.andWhere('region.name = :region', { region: query.region });
        if (query.kind)
            qb.andWhere('v.kind = :kind', { kind: query.kind });
        const rows = await qb.getMany();
        const all = await this.violations.find({ where: { brandId: ctx.brandId } });
        return {
            counts: {
                New: all.filter((v) => v.status === ViolationStatus.New).length,
                Acknowledged: all.filter((v) => v.status === ViolationStatus.Acknowledged).length,
                Resolved: all.filter((v) => v.status === ViolationStatus.Resolved).length,
            },
            violations: rows.map((v) => ({
                id: v.id,
                productName: v.listing.variant.product.name,
                variant: v.listing.variant.label,
                store: v.listing.store.name,
                channel: v.listing.store.channel.name,
                region: v.listing.store.region.name,
                kind: v.kind,
                observedPrice: v.observedPrice,
                threshold: v.threshold,
                gapPercent: violationGapPercent(v.observedPrice, v.threshold),
                status: v.status,
                stillBreaking: v.stillBreaking,
                firstSeenAt: v.firstSeenAt,
                lastSeenAt: v.lastSeenAt,
                note: v.note,
            })),
        };
    }
    async update(ctx, id, dto) {
        const violation = await this.violations.findOneBy({ id, brandId: ctx.brandId });
        if (!violation)
            throw new NotFoundException('Violation not found.');
        if (!canMoveViolation(violation.status, dto.status))
            throw new BadRequestException(`A ${violation.status} violation cannot move to ${dto.status}.`);
        violation.status = dto.status;
        if (dto.status === 'Acknowledged')
            violation.acknowledgedAt = new Date();
        if (dto.status === 'Resolved')
            violation.resolvedAt = new Date();
        if (dto.note)
            violation.note = dto.note.trim();
        await this.violations.save(violation);
        return { success: true, status: violation.status };
    }
    async notifyTeam(brandId, count) {
        const team = await this.users.find({ where: { brandId, role: In([UserRole.BrandAdmin, UserRole.BrandAnalyst]) } });
        for (const member of team) {
            await this.notifications.notify(member.id, 'brand', `${count} new MAP violation${count > 1 ? 's' : ''}`, 'A verified seller price broke your minimum advertised price or MSRP. Open Price compliance to review.');
        }
    }
};
__decorate([
    Cron(CronExpression.EVERY_HOUR, { name: 'map-compliance-scan' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ComplianceService.prototype, "scheduledScan", null);
ComplianceService = ComplianceService_1 = __decorate([
    Injectable(),
    __param(0, InjectRepository(MapRule)),
    __param(1, InjectRepository(MapViolation)),
    __param(2, InjectRepository(ProductVariant)),
    __param(3, InjectRepository(Listing)),
    __param(4, InjectRepository(User)),
    __metadata("design:paramtypes", [Repository,
        Repository,
        Repository,
        Repository,
        Repository,
        NotificationService])
], ComplianceService);
export { ComplianceService };
//# sourceMappingURL=compliance.service.js.map