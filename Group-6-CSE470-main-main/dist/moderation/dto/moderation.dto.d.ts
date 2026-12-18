export declare const CASE_KINDS: readonly ["price_outlier", "dispute", "anomaly", "burst", "collusion", "match", "review_report", "concern"];
export declare const DECISIONS: readonly ["approve", "reject", "confirm", "dismiss", "link", "new_product", "keep", "remove", "resolve"];
export declare class DecideCaseDto {
    decision: (typeof DECISIONS)[number];
    reason: string;
    variantId?: number;
}
export declare class CreateAppealDto {
    reason: string;
}
export declare class DecideAppealDto {
    outcome: 'uphold' | 'overturn';
    reason: string;
}
export declare class ResolveFlagDto {
    decision: 'approve' | 'reject';
    note: string;
}
