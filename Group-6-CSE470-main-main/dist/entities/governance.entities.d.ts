import { type Relation } from 'typeorm';
import { ProductVariant, Store } from './catalog.entities.js';
import { User } from './user.entity.js';
export declare enum MatchStatus {
    AutoMatched = "auto_matched",
    PendingReview = "pending_review",
    Linked = "linked",
    NewProduct = "new_product",
    Rejected = "rejected"
}
export declare class MatchCandidate {
    id: number;
    source: 'listing_import' | 'brand_feed' | 'manual';
    rawTitle: string;
    rawBrand: string | null;
    rawGtin: string | null;
    rawCategory: string | null;
    rawPack: string | null;
    storeId: number | null;
    store: Relation<Store> | null;
    price: number | null;
    suggestedVariantId: number | null;
    suggestedVariant: Relation<ProductVariant> | null;
    score: number | null;
    method: 'gtin' | 'text' | 'none';
    breakdown: Record<string, unknown> | null;
    engine: string;
    status: MatchStatus;
    resultVariantId: number | null;
    listingId: number | null;
    importedById: number | null;
    decidedById: number | null;
    decidedAt: Date | null;
    createdAt: Date;
}
export declare class PriceForecast {
    id: number;
    variantId: number;
    variant: Relation<ProductVariant>;
    direction: 'likely_to_drop' | 'stable' | 'likely_to_rise';
    currentPrice: number;
    predictedPrice: number;
    expectedChangePct: number;
    mape: number | null;
    observations: number;
    horizonDays: number;
    model: string;
    engine: string;
    points: Array<{
        day: string;
        price: number;
    }>;
    generatedAt: Date;
}
export type CaseKind = 'price_outlier' | 'dispute' | 'anomaly' | 'burst' | 'collusion' | 'match' | 'review_report' | 'concern';
export declare class ModerationAction {
    id: number;
    moderatorId: number;
    moderator: Relation<User>;
    caseKind: CaseKind;
    caseId: number;
    decision: string;
    reason: string;
    subjectUserId: number | null;
    targetLabel: string;
    trustDelta: number | null;
    appealable: boolean;
    createdAt: Date;
}
export declare enum AppealStatus {
    Open = "Open",
    Upheld = "Upheld",
    Overturned = "Overturned"
}
export declare class Appeal {
    id: number;
    actionId: number;
    action: Relation<ModerationAction>;
    appellantId: number;
    appellant: Relation<User>;
    reason: string;
    status: AppealStatus;
    decidedById: number | null;
    decisionReason: string | null;
    decidedAt: Date | null;
    createdAt: Date;
}
export declare class DataRequest {
    id: number;
    userId: number;
    type: 'export' | 'delete';
    status: 'completed' | 'failed';
    details: Record<string, unknown> | null;
    createdAt: Date;
}
export declare class AuditLog {
    id: number;
    action: string;
    entityType: string;
    entityId: string | null;
    actorId: number | null;
    actorRole: string | null;
    summary: string;
    details: string | null;
    createdAt: Date;
    previousHash: string;
    hash: string;
    preventUpdate(): void;
    preventRemove(): void;
}
