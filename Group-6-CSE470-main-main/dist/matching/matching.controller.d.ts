import type { SessionUser } from '../auth/session-user.js';
import { MatchStatus } from '../entities/governance.entities.js';
import { ImportListingsDto, PreviewMatchDto } from './dto/matching.dto.js';
import { MatchingService } from './matching.service.js';
export declare class MatchingController {
    private readonly matching;
    constructor(matching: MatchingService);
    preview(dto: PreviewMatchDto): Promise<{
        decision: import("../common/matching-rules.js").MatchDecision;
        method: "text" | "gtin" | "none";
        engine: "rules" | "ml";
        score: number | null;
        breakdown: import("../common/matching-rules.js").SimilarityBreakdown | null;
        match: {
            variantId: number;
            title: string;
            brand: string;
        } | null;
        alternatives: {
            variantId: number;
            title: string;
            brand: string;
            score: number;
        }[];
        thresholds: {
            auto: 0.85;
            review: 0.6;
        };
    }>;
    import(user: SessionUser, dto: ImportListingsDto): Promise<{
        summary: {
            total: number;
            autoMatched: number;
            pendingReview: number;
            newProducts: number;
            rejected: number;
        };
        results: import("./matching.service.js").ImportRowResult[];
    }>;
    candidates(status?: string): Promise<{
        id: number;
        title: string;
        brand: string | null;
        gtin: string | null;
        store: string | null;
        price: number | null;
        score: number | null;
        method: "text" | "gtin" | "none";
        engine: string;
        breakdown: Record<string, unknown> | null;
        status: MatchStatus;
        suggested: {
            variantId: number;
            title: string | null;
        } | null;
        result: {
            variantId: number;
            title: string | null;
        } | null;
        createdAt: Date;
    }[]>;
    evaluation(): Promise<{
        typescript: {
            pairs: number;
            truePositives: number;
            falsePositives: number;
            falseNegatives: number;
            sentToReview: number;
            precision: number | null;
            recall: number | null;
        };
        python: Record<string, unknown> | null;
        minimumPairs: 100;
        thresholds: {
            auto: 0.85;
            review: 0.6;
        };
    }>;
}
