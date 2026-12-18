import type { PriceSubmission } from '../entities/community.entities.js';
export declare function toSubmissionView(submission: PriceSubmission): {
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
};
export type SubmissionView = ReturnType<typeof toSubmissionView>;
export declare const submissionViewRelations: {
    readonly user: true;
    readonly evidence: true;
    readonly listing: {
        readonly variant: {
            readonly product: true;
        };
        readonly store: {
            readonly channel: true;
            readonly region: true;
        };
    };
};
