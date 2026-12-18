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
import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException, Optional } from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { DataSource, In, Repository } from 'typeorm';
import { AnomalyService } from '../anomaly/anomaly.service.js';
import { AuditService } from '../audit/audit.service.js';
import { levelFor } from '../common/trust-levels.js';
import { decideOutcome, summarizeVotes } from '../common/community-rules.js';
import { businessRules } from '../common/rules.config.js';
import { FlagKind, PriceSubmission, SubmissionStatus, VerificationVote, VoteDecision } from '../entities/community.entities.js';
import { ObservationSource } from '../entities/price-observation.entity.js';
import { User } from '../entities/user.entity.js';
import { SubmissionOutcomeService } from '../submission/submission-outcome.service.js';
import { submissionViewRelations, toSubmissionView } from '../submission/submission.view.js';
let VerificationService = class VerificationService {
    dataSource;
    submissions;
    votes;
    outcome;
    anomaly;
    audit;
    constructor(dataSource, submissions, votes, outcome, anomaly, audit) {
        this.dataSource = dataSource;
        this.submissions = submissions;
        this.votes = votes;
        this.outcome = outcome;
        this.anomaly = anomaly;
        this.audit = audit;
    }
    async feed(viewer) {
        const pending = await this.submissions.find({
            where: { status: SubmissionStatus.Pending },
            relations: submissionViewRelations,
            order: { createdAt: 'DESC' },
            take: 50,
        });
        const myVotes = viewer && pending.length
            ? await this.votes.findBy({ voterId: viewer.id, submissionId: In(pending.map((s) => s.id)) })
            : [];
        const myVoteBySubmission = new Map(myVotes.map((vote) => [vote.submissionId, vote.decision]));
        return pending.map((submission) => {
            const isOwn = viewer?.id === submission.userId;
            const myVote = myVoteBySubmission.get(submission.id) ?? null;
            return {
                ...toSubmissionView(submission),
                summary: {
                    confirmScore: submission.confirmScore,
                    disputeCount: submission.disputeCount,
                    threshold: businessRules.verificationThreshold,
                    disputesForModeration: businessRules.disputesForModeration,
                },
                submitterLevel: submission.user ? levelFor(submission.user.trustScore).level : null,
                isOwn,
                myVote,
                canVote: Boolean(viewer) && !isOwn && !myVote,
            };
        });
    }
    async castVote(voter, submissionId, decision) {
        const response = await this.dataSource.transaction(async (manager) => {
            const submission = await manager.findOneBy(PriceSubmission, { id: submissionId });
            if (!submission)
                throw new NotFoundException('Submission not found.');
            if (submission.status !== SubmissionStatus.Pending) {
                throw new BadRequestException(`Voting is closed: this submission is ${submission.status}.`);
            }
            if (submission.userId === voter.id) {
                throw new ForbiddenException('You cannot vote on your own submission.');
            }
            if (await manager.existsBy(VerificationVote, { submissionId, voterId: voter.id })) {
                throw new ConflictException('You have already voted on this submission.');
            }
            const { trustScore } = await manager.findOneByOrFail(User, { id: voter.id });
            await manager.save(manager.create(VerificationVote, { submissionId, voterId: voter.id, decision, weight: trustScore }));
            await this.audit?.record({ action: 'vote.cast', entityType: 'submission', entityId: submissionId, actor: { id: voter.id, role: voter.role }, summary: `${voter.name} voted "${decision}" with weight ${trustScore.toFixed(2)}.`, details: { decision, weight: trustScore } }, manager);
            const allVotes = await manager.findBy(VerificationVote, { submissionId });
            const summary = summarizeVotes(allVotes);
            submission.confirmScore = summary.confirmScore;
            submission.disputeCount = summary.disputeCount;
            const result = decideOutcome(summary);
            if (result === 'verified') {
                await this.outcome.markVerified(manager, submission, ObservationSource.Community);
            }
            else if (result === 'moderation') {
                await this.outcome.sendToModeration(manager, submission, `Disputed by ${summary.disputeCount} community members.`, FlagKind.Dispute, 2, { disputeCount: summary.disputeCount, confirmScore: summary.confirmScore });
            }
            else {
                await manager.save(submission);
            }
            return {
                success: true,
                status: submission.status,
                yourWeight: trustScore,
                confirmScore: summary.confirmScore,
                disputeCount: summary.disputeCount,
                threshold: businessRules.verificationThreshold,
                thresholdReached: summary.confirmScore >= businessRules.verificationThreshold,
                message: this.describe(result, decision, trustScore),
            };
        });
        if (decision === VoteDecision.Confirm)
            await this.anomaly?.checkCollusion(voter.id);
        return response;
    }
    describe(result, decision, weight) {
        const recorded = `Your ${decision} vote counted with weight ${weight.toFixed(2)}.`;
        if (result === 'verified')
            return `${recorded} The price is now Verified and added to the price history.`;
        if (result === 'moderation')
            return `${recorded} Two disputes reached: the submission was sent to moderators.`;
        return `${recorded} The submission is still Pending.`;
    }
};
VerificationService = __decorate([
    Injectable(),
    __param(0, InjectDataSource()),
    __param(1, InjectRepository(PriceSubmission)),
    __param(2, InjectRepository(VerificationVote)),
    __param(4, Optional()),
    __param(5, Optional()),
    __metadata("design:paramtypes", [DataSource,
        Repository,
        Repository,
        SubmissionOutcomeService,
        AnomalyService,
        AuditService])
], VerificationService);
export { VerificationService };
//# sourceMappingURL=verification.service.js.map