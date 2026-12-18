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
import { AuditService } from '../audit/audit.service.js';
import { TrustService } from '../common/trust.service.js';
import { Listing } from '../entities/catalog.entities.js';
import { FlagKind, FlagStatus, ModerationFlag, SubmissionStatus } from '../entities/community.entities.js';
import { ObservationSource, PriceObservation } from '../entities/price-observation.entity.js';
let SubmissionOutcomeService = class SubmissionOutcomeService {
    trustService;
    audit;
    constructor(trustService, audit) {
        this.trustService = trustService;
        this.audit = audit;
    }
    async markVerified(manager, submission, source, actor) {
        submission.status = SubmissionStatus.Verified;
        submission.decidedAt = new Date();
        await manager.save(submission);
        const observation = await manager.save(manager.create(PriceObservation, {
            listingId: submission.listingId,
            price: submission.price,
            observedAt: submission.observedAt,
            verified: true,
            source,
            submissionId: submission.id,
        }));
        const listing = await manager.findOneByOrFail(Listing, { id: submission.listingId });
        if (!listing.lastObservedAt || submission.observedAt >= listing.lastObservedAt) {
            listing.currentPrice = submission.price;
            listing.lastObservedAt = submission.observedAt;
            listing.lastVerified = true;
            listing.lastSource = source;
            await manager.save(listing);
        }
        await this.audit?.record({
            action: 'submission.verified',
            entityType: 'submission',
            entityId: submission.id,
            actor: actor ? { id: actor.id, role: actor.role } : null,
            summary: `Submission #${submission.id} verified (${source === ObservationSource.Community ? `community score ${submission.confirmScore}` : 'moderator decision'}); price ৳${submission.price} added as observation #${observation.id}.`,
            details: { observationId: observation.id, listingId: submission.listingId, price: submission.price, source, confirmScore: submission.confirmScore },
        }, manager);
        await this.trustService.applyOutcome(manager, submission.userId, true, `Submission #${submission.id} verified`, submission.id);
        return observation;
    }
    async markRejected(manager, submission, actor) {
        submission.status = SubmissionStatus.Rejected;
        submission.decidedAt = new Date();
        await manager.save(submission);
        await this.audit?.record({ action: 'submission.rejected', entityType: 'submission', entityId: submission.id, actor: actor ? { id: actor.id, role: actor.role } : null, summary: `Submission #${submission.id} rejected.` }, manager);
        await this.trustService.applyOutcome(manager, submission.userId, false, `Submission #${submission.id} rejected`, submission.id);
    }
    async sendToModeration(manager, submission, reason, kind = FlagKind.Dispute, severity = 2, details = null) {
        submission.status = SubmissionStatus.UnderReview;
        submission.flagReason = reason;
        await manager.save(submission);
        const flag = await manager.save(manager.create(ModerationFlag, { submissionId: submission.id, subjectUserId: submission.userId, reason, status: FlagStatus.Open, kind, severity, details }));
        await this.audit?.record({ action: 'submission.flagged', entityType: 'submission', entityId: submission.id, summary: `Submission #${submission.id} sent to moderators (${kind}): ${reason}`, details: { flagId: flag.id, kind, severity, ...details } }, manager);
        return flag;
    }
};
SubmissionOutcomeService = __decorate([
    Injectable(),
    __param(1, Optional()),
    __metadata("design:paramtypes", [TrustService,
        AuditService])
], SubmissionOutcomeService);
export { SubmissionOutcomeService };
//# sourceMappingURL=submission-outcome.service.js.map