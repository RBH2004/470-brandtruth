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
import { BadRequestException, ConflictException, Injectable, NotFoundException, Optional } from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { Between, DataSource, Not, Repository } from 'typeorm';
import { AnomalyService } from '../anomaly/anomaly.service.js';
import { AuditService } from '../audit/audit.service.js';
import { outlierSeverity } from '../common/anomaly-rules.js';
import { deviationFromMedian, isSuspiciousPrice, median } from '../common/community-rules.js';
import { businessRules } from '../common/rules.config.js';
import { Listing, ProductVariant, Store } from '../entities/catalog.entities.js';
import { Evidence, FlagKind, PriceSubmission, SubmissionStatus } from '../entities/community.entities.js';
import { PriceObservation } from '../entities/price-observation.entity.js';
import { EvidenceStorageService } from './evidence-storage.service.js';
import { SubmissionOutcomeService } from './submission-outcome.service.js';
import { submissionViewRelations, toSubmissionView } from './submission.view.js';
const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;
let SubmissionService = class SubmissionService {
    dataSource;
    submissions;
    variants;
    stores;
    listings;
    evidence;
    evidenceStorage;
    outcome;
    anomaly;
    audit;
    constructor(dataSource, submissions, variants, stores, listings, evidence, evidenceStorage, outcome, anomaly, audit) {
        this.dataSource = dataSource;
        this.submissions = submissions;
        this.variants = variants;
        this.stores = stores;
        this.listings = listings;
        this.evidence = evidence;
        this.evidenceStorage = evidenceStorage;
        this.outcome = outcome;
        this.anomaly = anomaly;
        this.audit = audit;
    }
    async create(user, dto, files) {
        this.evidenceStorage.validate(files);
        const variant = await this.variants.findOne({ where: { id: dto.variantId }, relations: { product: true } });
        if (!variant)
            throw new NotFoundException('Product variant not found.');
        const store = await this.stores.findOne({ where: { id: dto.storeId }, relations: { channel: true } });
        if (!store)
            throw new NotFoundException('Store not found.');
        if (!store.active)
            throw new BadRequestException(`${store.name} has been deactivated by an admin and no longer accepts new prices.`);
        const observedAt = dto.observedAt ? new Date(dto.observedAt) : new Date();
        this.assertObservedAtAllowed(observedAt, store.channel.kind);
        const listing = await this.findOrCreateListing(variant.id, store.id);
        await this.assertNotDuplicate(user.id, listing.id, observedAt);
        const referenceMedian = await this.verifiedMedian(variant.id);
        const suspicious = isSuspiciousPrice(dto.price, referenceMedian);
        const deviation = referenceMedian ? deviationFromMedian(dto.price, referenceMedian) : null;
        const anomalyCheck = this.anomaly ? await this.anomaly.assessVariantPrice(variant.id, dto.price) : null;
        const flagged = suspicious || Boolean(anomalyCheck?.outlier);
        const storedNames = [];
        try {
            for (const file of files)
                storedNames.push(await this.evidenceStorage.save(file));
            const submissionId = await this.dataSource.transaction(async (manager) => {
                const submission = await manager.save(manager.create(PriceSubmission, {
                    userId: user.id,
                    listingId: listing.id,
                    price: dto.price,
                    observedAt,
                    note: dto.note?.trim() || null,
                    referenceMedian,
                    deviation,
                    status: SubmissionStatus.Pending,
                }));
                await manager.save(files.map((file, index) => manager.create(Evidence, {
                    submissionId: submission.id,
                    kind: dto.evidenceKind ?? 'receipt',
                    originalName: file.originalname.slice(0, 255),
                    storedName: storedNames[index],
                    mimeType: file.mimetype,
                    sizeBytes: file.size,
                })));
                await this.audit?.record({
                    action: 'submission.created',
                    entityType: 'submission',
                    entityId: submission.id,
                    actor: { id: user.id, role: user.role },
                    summary: `${user.name} submitted ৳${dto.price} for ${variant.product.name} (${variant.label}) at ${store.name} with ${files.length} evidence file(s).`,
                    details: { listingId: listing.id, price: dto.price, observedAt: observedAt.toISOString(), evidence: files.length, referenceMedian },
                }, manager);
                if (flagged) {
                    const reasons = [];
                    if (suspicious && deviation !== null) {
                        reasons.push(`Price is ${Math.round(deviation * 100)}% away from the verified median of ৳${referenceMedian} (limit ${businessRules.maxPercentDeltaForFlag * 100}%).`);
                    }
                    if (anomalyCheck?.outlier)
                        reasons.push(this.anomaly.describe(anomalyCheck));
                    await this.outcome.sendToModeration(manager, submission, reasons.join(' '), anomalyCheck?.outlier ? FlagKind.Anomaly : FlagKind.PriceOutlier, Math.max(outlierSeverity(anomalyCheck?.z ?? null), suspicious ? 2 : 1), { deviation, referenceMedian, ...anomalyCheck });
                }
                return submission.id;
            });
            await this.anomaly?.checkBurst(user.id);
            const saved = await this.findView(submissionId);
            return {
                success: true,
                flagged,
                message: flagged
                    ? 'Price submitted, but it is far from the verified median, so a moderator will review it first.'
                    : 'Price submitted with evidence and queued for community verification.',
                submission: saved,
            };
        }
        catch (error) {
            await Promise.all(storedNames.map((name) => this.evidenceStorage.remove(name)));
            throw error;
        }
    }
    async listMine(userId) {
        const rows = await this.submissions.find({
            where: { userId },
            relations: submissionViewRelations,
            order: { createdAt: 'DESC' },
        });
        return rows.map(toSubmissionView);
    }
    async findView(id) {
        const submission = await this.submissions.findOne({ where: { id }, relations: submissionViewRelations });
        if (!submission)
            throw new NotFoundException('Submission not found.');
        return toSubmissionView(submission);
    }
    async formOptions() {
        const [variants, stores] = await Promise.all([
            this.variants.find({ relations: { product: { brand: true } }, order: { product: { name: 'ASC' }, id: 'ASC' } }),
            this.stores.find({ where: { active: true }, relations: { channel: true, region: true }, order: { name: 'ASC' } }),
        ]);
        return {
            variants: variants.map((v) => ({
                id: v.id,
                productId: v.productId,
                label: `${v.product.name} – ${v.label}`,
                brand: v.product.brand.name,
            })),
            stores: stores.map((s) => ({ id: s.id, name: s.name, channel: s.channel.name, region: s.region.name })),
        };
    }
    async getEvidenceFile(submissionId, evidenceId) {
        const file = await this.evidence.findOneBy({ id: evidenceId, submissionId });
        if (!file)
            throw new NotFoundException('Evidence file not found.');
        return { path: this.evidenceStorage.pathOf(file.storedName), mimeType: file.mimeType, originalName: file.originalName };
    }
    assertObservedAtAllowed(observedAt, channelKind) {
        if (Number.isNaN(observedAt.getTime()))
            throw new BadRequestException('Observed date is not valid.');
        if (observedAt.getTime() > Date.now() + 5 * 60 * 1000) {
            throw new BadRequestException('Observed date cannot be in the future.');
        }
        const maxAgeDays = channelKind === 'online' ? businessRules.staleDays.online : businessRules.staleDays.inStore;
        if (Date.now() - observedAt.getTime() > maxAgeDays * DAY_MS) {
            throw new BadRequestException(`Prices older than ${maxAgeDays} days are too stale for this channel.`);
        }
    }
    async assertNotDuplicate(userId, listingId, observedAt) {
        const windowMs = businessRules.duplicateWindowHours * HOUR_MS;
        const existing = await this.submissions.findOne({
            where: {
                userId,
                listingId,
                status: Not(SubmissionStatus.Rejected),
                observedAt: Between(new Date(observedAt.getTime() - windowMs + 1), new Date(observedAt.getTime() + windowMs - 1)),
            },
        });
        if (existing) {
            throw new ConflictException(`Duplicate: you already submitted a price for this product at this store within ${businessRules.duplicateWindowHours} hours (submission #${existing.id}).`);
        }
    }
    async verifiedMedian(variantId) {
        const since = new Date(Date.now() - businessRules.medianWindowDays * DAY_MS);
        const rows = await this.dataSource
            .getRepository(PriceObservation)
            .createQueryBuilder('obs')
            .innerJoin('obs.listing', 'listing')
            .select('obs.price', 'price')
            .where('listing.variantId = :variantId', { variantId })
            .andWhere('obs.verified = :verified', { verified: true })
            .andWhere('obs.observedAt >= :since', { since })
            .getRawMany();
        return median(rows.map((row) => Number(row.price)));
    }
    async findOrCreateListing(variantId, storeId) {
        const existing = await this.listings.findOneBy({ variantId, storeId });
        return existing ?? this.listings.save(this.listings.create({ variantId, storeId }));
    }
};
SubmissionService = __decorate([
    Injectable(),
    __param(0, InjectDataSource()),
    __param(1, InjectRepository(PriceSubmission)),
    __param(2, InjectRepository(ProductVariant)),
    __param(3, InjectRepository(Store)),
    __param(4, InjectRepository(Listing)),
    __param(5, InjectRepository(Evidence)),
    __param(8, Optional()),
    __param(9, Optional()),
    __metadata("design:paramtypes", [DataSource,
        Repository,
        Repository,
        Repository,
        Repository,
        Repository,
        EvidenceStorageService,
        SubmissionOutcomeService,
        AnomalyService,
        AuditService])
], SubmissionService);
export { SubmissionService };
//# sourceMappingURL=submission.service.js.map