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
var AnomalyService_1;
import { Injectable, Logger, Optional } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource, In, MoreThanOrEqual } from 'typeorm';
import { AuditService } from '../audit/audit.service.js';
import { detectBursts, findCollusionPairs, outlierSeverity, zScore } from '../common/anomaly-rules.js';
import { businessRules } from '../common/rules.config.js';
import { FlagKind, FlagStatus, ModerationFlag, PriceSubmission, SubmissionStatus, VerificationVote, VoteDecision } from '../entities/community.entities.js';
import { PriceObservation } from '../entities/price-observation.entity.js';
import { MlClient } from '../ml/ml.client.js';
import { SubmissionOutcomeService } from '../submission/submission-outcome.service.js';
const DAY_MS = 24 * 60 * 60 * 1000;
let AnomalyService = AnomalyService_1 = class AnomalyService {
    dataSource;
    outcome;
    ml;
    audit;
    logger = new Logger(AnomalyService_1.name);
    constructor(dataSource, outcome, ml, audit) {
        this.dataSource = dataSource;
        this.outcome = outcome;
        this.ml = ml;
        this.audit = audit;
    }
    async verifiedHistory(variantId, manager = this.dataSource.manager, now = new Date()) {
        const since = new Date(now.getTime() - businessRules.anomalyWindowDays * DAY_MS);
        const rows = await manager
            .getRepository(PriceObservation)
            .createQueryBuilder('obs')
            .innerJoin('obs.listing', 'listing')
            .select('obs.price', 'price')
            .where('listing.variantId = :variantId', { variantId })
            .andWhere('obs.verified = :verified', { verified: true })
            .andWhere('obs.observedAt >= :since', { since })
            .getRawMany();
        return rows.map((r) => Number(r.price));
    }
    async checkPrice(price, history) {
        const ml = await this.ml?.post('/api/anomaly', { items: [{ price, history }] }, 2500);
        const result = ml?.results?.[0];
        if (result && typeof result.outlier === 'boolean') {
            return { enoughData: result.enoughData, points: result.points, outlier: result.outlier, z: result.z ?? null, mean: result.mean ?? null, stdDev: result.stdDev ?? null, isolationScore: result.isolationScore ?? null, method: result.method ?? null, engine: 'ml' };
        }
        const z = zScore(price, history);
        return { enoughData: z.z !== null, points: z.points, outlier: z.outlier, z: z.z, mean: z.mean, stdDev: z.stdDev, isolationScore: null, method: z.outlier ? 'z-score' : null, engine: 'rules' };
    }
    async assessVariantPrice(variantId, price, manager) {
        return this.checkPrice(price, await this.verifiedHistory(variantId, manager));
    }
    describe(check) {
        const how = check.method === 'isolation-forest' ? `isolation-forest score ${check.isolationScore}` : `z-score ${check.z}`;
        return `Statistical outlier (${how}) against ${check.points} verified prices from the last ${businessRules.anomalyWindowDays} days (mean ৳${check.mean}).`;
    }
    async checkBurst(userId, now = new Date()) {
        const since = new Date(now.getTime() - 2 * 60 * 60 * 1000);
        const recent = await this.dataSource.getRepository(PriceSubmission).find({ where: { userId, createdAt: MoreThanOrEqual(since) }, select: { id: true, userId: true, createdAt: true } });
        const [burst] = detectBursts(recent);
        if (!burst)
            return null;
        return this.raiseAccountFlag(FlagKind.Burst, userId, null, 3, `${burst.count} submissions within one hour (limit ${businessRules.burstMaxPerHour}).`, {
            count: burst.count,
            windowStart: burst.windowStart.toISOString(),
            windowEnd: burst.windowEnd.toISOString(),
        });
    }
    async checkCollusion(voterId) {
        const confirms = await this.confirmEdges();
        const pairs = findCollusionPairs(confirms).filter((p) => p.userA === voterId || p.userB === voterId);
        const flags = [];
        for (const pair of pairs) {
            const flag = await this.raiseAccountFlag(FlagKind.Collusion, pair.userA, pair.userB, 3, `Accounts #${pair.userA} and #${pair.userB} confirmed each other ${pair.total} times.`, { ...pair });
            if (flag)
                flags.push(flag);
        }
        return flags;
    }
    async scheduledScan() {
        const result = await this.scan();
        if (result.outliers + result.bursts + result.collusion > 0)
            this.logger.log(`Anomaly scan flagged ${JSON.stringify(result)}.`);
    }
    async scan(now = new Date()) {
        let outliers = 0;
        const pending = await this.dataSource.getRepository(PriceSubmission).find({
            where: { status: SubmissionStatus.Pending, createdAt: MoreThanOrEqual(new Date(now.getTime() - businessRules.anomalyWindowDays * DAY_MS)) },
            relations: { listing: true },
        });
        for (const submission of pending) {
            const check = await this.assessVariantPrice(submission.listing.variantId, submission.price);
            if (!check.outlier)
                continue;
            await this.dataSource.transaction((m) => this.outcome.sendToModeration(m, submission, this.describe(check), FlagKind.Anomaly, outlierSeverity(check.z), { ...check }));
            outliers += 1;
        }
        let bursts = 0;
        const lastDay = await this.dataSource.getRepository(PriceSubmission).find({ where: { createdAt: MoreThanOrEqual(new Date(now.getTime() - DAY_MS)) }, select: { id: true, userId: true, createdAt: true } });
        for (const burst of detectBursts(lastDay)) {
            const flag = await this.raiseAccountFlag(FlagKind.Burst, burst.userId, null, 3, `${burst.count} submissions within one hour (limit ${businessRules.burstMaxPerHour}).`, {
                count: burst.count,
                windowStart: burst.windowStart.toISOString(),
                windowEnd: burst.windowEnd.toISOString(),
            });
            if (flag)
                bursts += 1;
        }
        let collusion = 0;
        for (const pair of findCollusionPairs(await this.confirmEdges())) {
            const flag = await this.raiseAccountFlag(FlagKind.Collusion, pair.userA, pair.userB, 3, `Accounts #${pair.userA} and #${pair.userB} confirmed each other ${pair.total} times.`, { ...pair });
            if (flag)
                collusion += 1;
        }
        return { outliers, bursts, collusion, scannedPending: pending.length, at: now.toISOString() };
    }
    async confirmEdges() {
        const rows = await this.dataSource
            .getRepository(VerificationVote)
            .createQueryBuilder('v')
            .innerJoin('v.submission', 's')
            .select('v.voterId', 'voterId')
            .addSelect('s.userId', 'authorId')
            .where('v.decision = :d', { d: VoteDecision.Confirm })
            .getRawMany();
        return rows.map((r) => ({ voterId: Number(r.voterId), authorId: Number(r.authorId) }));
    }
    async raiseAccountFlag(kind, subjectUserId, relatedUserId, severity, reason, details) {
        const repo = this.dataSource.getRepository(ModerationFlag);
        const existing = await repo.find({ where: { kind, subjectUserId, ...(relatedUserId ? { relatedUserId } : {}) }, order: { id: 'DESC' } });
        const measure = (d) => Number(d?.total ?? d?.count ?? 0);
        if (existing.some((f) => f.status === FlagStatus.Open))
            return null;
        if (existing.some((f) => measure(f.details) >= measure(details)))
            return null;
        return this.dataSource.transaction(async (m) => {
            const flag = await m.save(m.create(ModerationFlag, { kind, subjectUserId, relatedUserId, severity, reason, details, status: FlagStatus.Open }));
            await this.audit?.record({ action: 'flag.created', entityType: 'user', entityId: subjectUserId, summary: `${kind === FlagKind.Burst ? 'Burst' : 'Collusion'} flag #${flag.id}: ${reason}`, details: { flagId: flag.id, ...details } }, m);
            return flag;
        });
    }
    async evidenceSubmissions(flag) {
        const users = [flag.subjectUserId, flag.relatedUserId].filter((id) => id !== null);
        if (users.length === 0)
            return [];
        return this.dataSource.getRepository(PriceSubmission).find({ where: { userId: In(users) }, order: { createdAt: 'DESC' }, take: 15, relations: { listing: { variant: { product: true }, store: true } } });
    }
};
__decorate([
    Cron(CronExpression.EVERY_HOUR, { name: 'anomaly-scan' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AnomalyService.prototype, "scheduledScan", null);
AnomalyService = AnomalyService_1 = __decorate([
    Injectable(),
    __param(0, InjectDataSource()),
    __param(2, Optional()),
    __param(3, Optional()),
    __metadata("design:paramtypes", [DataSource,
        SubmissionOutcomeService,
        MlClient,
        AuditService])
], AnomalyService);
export { AnomalyService };
//# sourceMappingURL=anomaly.service.js.map