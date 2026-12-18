import type { SessionUser } from '../auth/session-user.js';
import { VoteDto } from './dto/vote.dto.js';
import { VerificationService } from './verification.service.js';
export declare class VerificationController {
    private readonly verificationService;
    constructor(verificationService: VerificationService);
    feed(user?: SessionUser): Promise<{
        summary: {
            confirmScore: number;
            disputeCount: number;
            threshold: 3;
            disputesForModeration: 2;
        };
        submitterLevel: import("../common/trust-levels.js").TrustLevel | null;
        isOwn: boolean;
        myVote: import("../entities/community.entities.js").VoteDecision | null;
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
        status: import("../entities/community.entities.js").SubmissionStatus;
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
    vote(id: number, dto: VoteDto, user: SessionUser): Promise<{
        success: boolean;
        status: import("../entities/community.entities.js").SubmissionStatus.Pending;
        yourWeight: number;
        confirmScore: number;
        disputeCount: number;
        threshold: 3;
        thresholdReached: boolean;
        message: string;
    }>;
}
