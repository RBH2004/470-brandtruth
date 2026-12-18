import { type Relation } from 'typeorm';
import { Listing } from './catalog.entities.js';
import { User } from './user.entity.js';
export declare enum SubmissionStatus {
    Pending = "Pending",
    UnderReview = "UnderReview",
    Verified = "Verified",
    Rejected = "Rejected"
}
export declare enum VoteDecision {
    Confirm = "confirm",
    Dispute = "dispute"
}
export declare class PriceSubmission {
    id: number;
    userId: number;
    user: Relation<User>;
    listingId: number;
    listing: Relation<Listing>;
    price: number;
    observedAt: Date;
    status: SubmissionStatus;
    note: string | null;
    referenceMedian: number | null;
    deviation: number | null;
    flagReason: string | null;
    confirmScore: number;
    disputeCount: number;
    decidedAt: Date | null;
    createdAt: Date;
    evidence: Relation<Evidence[]>;
    votes: Relation<VerificationVote[]>;
}
export declare class Evidence {
    id: number;
    submissionId: number;
    submission: Relation<PriceSubmission>;
    kind: 'photo' | 'receipt';
    originalName: string;
    storedName: string;
    mimeType: string;
    sizeBytes: number;
    createdAt: Date;
}
export declare class VerificationVote {
    id: number;
    submissionId: number;
    submission: Relation<PriceSubmission>;
    voterId: number;
    voter: Relation<User>;
    decision: VoteDecision;
    weight: number;
    createdAt: Date;
}
export declare class TrustScoreEvent {
    id: number;
    userId: number;
    user: Relation<User>;
    delta: number;
    scoreAfter: number;
    reason: string;
    submissionId: number | null;
    createdAt: Date;
}
export declare enum FlagStatus {
    Open = "Open",
    Resolved = "Resolved"
}
export declare enum FlagKind {
    PriceOutlier = "price_outlier",
    Dispute = "dispute",
    Anomaly = "anomaly",
    Burst = "burst",
    Collusion = "collusion",
    Match = "match"
}
export declare class ModerationFlag {
    id: number;
    kind: FlagKind;
    severity: number;
    submissionId: number | null;
    submission: Relation<PriceSubmission> | null;
    subjectUserId: number | null;
    relatedUserId: number | null;
    matchCandidateId: number | null;
    details: Record<string, unknown> | null;
    reason: string;
    status: FlagStatus;
    resolution: 'approved' | 'rejected' | null;
    resolvedById: number | null;
    resolutionNote: string | null;
    resolvedAt: Date | null;
    createdAt: Date;
}
