import { DataSource, Repository } from 'typeorm';
import { AnomalyService } from '../anomaly/anomaly.service.js';
import { AuditService } from '../audit/audit.service.js';
import type { SessionUser } from '../auth/session-user.js';
import { PriceSubmission, SubmissionStatus, VerificationVote, VoteDecision } from '../entities/community.entities.js';
import { SubmissionOutcomeService } from '../submission/submission-outcome.service.js';
export declare class VerificationService {
    private readonly dataSource;
    private readonly submissions;
    private readonly votes;
    private readonly outcome;
    private readonly anomaly?;
    private readonly audit?;
    constructor(dataSource: DataSource, submissions: Repository<PriceSubmission>, votes: Repository<VerificationVote>, outcome: SubmissionOutcomeService, anomaly?: AnomalyService | undefined, audit?: AuditService | undefined);
    feed(viewer?: SessionUser): Promise<{
        summary: {
            confirmScore: number;
            disputeCount: number;
            threshold: 3;
            disputesForModeration: 2;
        };
        submitterLevel: import("../common/trust-levels.js").TrustLevel | null;
        isOwn: boolean;
        myVote: VoteDecision | null;
        canVote: boolean;
        id: number;
        productId: number;
        productName: string;
        variantLabel: string;
        store: string;
        channel: string;
        region: string;
        price: number;
        observedAt: Date;
        date: string;
        status: SubmissionStatus;
        note: string | null;
        referenceMedian: number | null;
        deviationPercent: number | null;
        flagReason: string | null;
        confirmScore: number;
        disputeCount: number;
        threshold: 3;
        submittedBy: {
            id: number;
            name: string;
            trustScore: number;
        } | null;
        evidence: {
            id: number;
            kind: "photo" | "receipt";
            originalName: string;
            url: string;
        }[];
        createdAt: Date;
        decidedAt: Date | null;
    }[]>;
    castVote(voter: SessionUser, submissionId: number, decision: VoteDecision): Promise<{
        success: boolean;
        status: SubmissionStatus.Pending;
        yourWeight: number;
        confirmScore: number;
        disputeCount: number;
        threshold: 3;
        thresholdReached: boolean;
        message: string;
    }>;
    private describe;
}
