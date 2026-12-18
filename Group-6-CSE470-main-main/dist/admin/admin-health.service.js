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
import { Injectable, Optional } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource, IsNull, MoreThanOrEqual, Not } from 'typeorm';
import { AuditService } from '../audit/audit.service.js';
import { businessRules } from '../common/rules.config.js';
import { ApplicationStatus, BrandApplication } from '../entities/brand.entities.js';
import { Listing, ProductVariant, Store } from '../entities/catalog.entities.js';
import { FlagStatus, ModerationFlag, PriceSubmission, SubmissionStatus } from '../entities/community.entities.js';
import { Concern, ConcernStatus, ReportStatus, ReviewReport } from '../entities/engagement.entities.js';
import { Appeal, AppealStatus, MatchCandidate, MatchStatus, PriceForecast } from '../entities/governance.entities.js';
import { PriceObservation } from '../entities/price-observation.entity.js';
import { User } from '../entities/user.entity.js';
import { MlClient } from '../ml/ml.client.js';
const DAY_MS = 24 * 60 * 60 * 1000;
let AdminHealthService = class AdminHealthService {
    dataSource;
    ml;
    audit;
    constructor(dataSource, ml, audit) {
        this.dataSource = dataSource;
        this.ml = ml;
        this.audit = audit;
    }
    async health() {
        const m = this.dataSource.manager;
        const windowDays = 30;
        const since = new Date(Date.now() - windowDays * DAY_MS);
        const totalVariants = await m.count(ProductVariant);
        const coveredRow = await m
            .getRepository(PriceObservation)
            .createQueryBuilder('o')
            .innerJoin('o.listing', 'l')
            .select('COUNT(DISTINCT l.variantId)', 'n')
            .where('o.verified = :v AND o.observedAt >= :since', { v: true, since })
            .getRawOne();
        const covered = Number(coveredRow?.n ?? 0);
        const verified = await m.count(PriceSubmission, { where: { status: SubmissionStatus.Verified, createdAt: MoreThanOrEqual(since) } });
        const rejected = await m.count(PriceSubmission, { where: { status: SubmissionStatus.Rejected, createdAt: MoreThanOrEqual(since) } });
        const pending = await m.count(PriceSubmission, { where: { status: SubmissionStatus.Pending } });
        const underReview = await m.count(PriceSubmission, { where: { status: SubmissionStatus.UnderReview } });
        const flagRows = await m.getRepository(ModerationFlag).createQueryBuilder('f').select('f.kind', 'kind').addSelect('COUNT(*)', 'n').where('f.status = :s', { s: FlagStatus.Open }).groupBy('f.kind').getRawMany();
        const flagsByKind = Object.fromEntries(flagRows.map((r) => [r.kind, Number(r.n)]));
        const openFlags = Object.values(flagsByKind).reduce((s, n) => s + n, 0);
        const openReports = await m.count(ReviewReport, { where: { status: ReportStatus.Open } });
        const escalated = await m.count(Concern, { where: { status: ConcernStatus.Escalated } });
        const roleRows = await m.getRepository(User).createQueryBuilder('u').select('u.role', 'role').addSelect('COUNT(*)', 'n').where('u.deletedAt IS NULL').groupBy('u.role').getRawMany();
        const python = this.ml ? await this.ml.get('/health') : null;
        const chain = this.audit ? await this.audit.verify() : null;
        return {
            generatedAt: new Date().toISOString(),
            windowDays,
            coverage: { variantsWithRecentVerifiedPrice: covered, totalVariants, pct: pct(covered, totalVariants) },
            verification: { verified, rejected, pct: pct(verified, verified + rejected), pending, underReview },
            moderation: {
                openFlags,
                flagsByKind,
                openReviewReports: openReports,
                escalatedConcerns: escalated,
                totalOpenCases: openFlags + openReports + escalated,
                openAppeals: await m.count(Appeal, { where: { status: AppealStatus.Open } }),
            },
            pendingBrandApplications: await m.count(BrandApplication, { where: { status: ApplicationStatus.Submitted } }),
            matching: {
                pendingReview: await m.count(MatchCandidate, { where: { status: MatchStatus.PendingReview } }),
                autoMatched: await m.count(MatchCandidate, { where: { status: MatchStatus.AutoMatched } }),
            },
            users: { byRole: Object.fromEntries(roleRows.map((r) => [r.role, Number(r.n)])), deleted: await m.count(User, { where: { deletedAt: Not(IsNull()) } }) },
            activity: {
                observationsLast7Days: await m.count(PriceObservation, { where: { observedAt: MoreThanOrEqual(new Date(Date.now() - 7 * DAY_MS)) } }),
                submissionsLast7Days: await m.count(PriceSubmission, { where: { createdAt: MoreThanOrEqual(new Date(Date.now() - 7 * DAY_MS)) } }),
            },
            masterData: {
                activeStores: await m.count(Store, { where: { active: true } }),
                inactiveStores: await m.count(Store, { where: { active: false } }),
                listings: await m.count(Listing),
            },
            forecasts: { variants: await m.count(PriceForecast), minObservations: businessRules.forecastMinObservations },
            pythonService: python ? { status: 'online', models: python.models ?? null } : { status: 'offline (TypeScript fallbacks in use)' },
            auditChain: chain,
        };
    }
};
AdminHealthService = __decorate([
    Injectable(),
    __param(0, InjectDataSource()),
    __param(1, Optional()),
    __param(2, Optional()),
    __metadata("design:paramtypes", [DataSource,
        MlClient,
        AuditService])
], AdminHealthService);
export { AdminHealthService };
function pct(part, whole) {
    return whole ? Math.round((part / whole) * 1000) / 10 : null;
}
//# sourceMappingURL=admin-health.service.js.map