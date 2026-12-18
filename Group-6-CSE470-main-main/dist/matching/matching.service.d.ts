import { DataSource, type EntityManager } from 'typeorm';
import { AuditService } from '../audit/audit.service.js';
import type { SessionUser } from '../auth/session-user.js';
import { type BestMatch, type CatalogEntry } from '../common/matching-rules.js';
import { PriceNormalizationService } from '../common/price-normalization.service.js';
import { MatchStatus } from '../entities/governance.entities.js';
import { MlClient } from '../ml/ml.client.js';
import type { ImportListingsDto, PreviewMatchDto } from './dto/matching.dto.js';
export interface ImportRowResult {
    line: number;
    title: string;
    status: 'auto_matched' | 'pending_review' | 'new_product' | 'rejected';
    message: string;
    candidateId?: number;
    score?: number | null;
    product?: string | null;
}
export declare class MatchingService {
    private readonly dataSource;
    private readonly normalization;
    private readonly ml?;
    private readonly audit?;
    constructor(dataSource: DataSource, normalization: PriceNormalizationService, ml?: MlClient | undefined, audit?: AuditService | undefined);
    catalogEntries(manager?: EntityManager): Promise<CatalogEntry[]>;
    score(incoming: {
        title: string;
        brand?: string | null;
        gtin?: string | null;
    }, catalog: CatalogEntry[]): Promise<BestMatch & {
        engine: 'ml' | 'rules';
    }>;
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
    importListings(user: SessionUser, dto: ImportListingsDto): Promise<{
        summary: {
            total: number;
            autoMatched: number;
            pendingReview: number;
            newProducts: number;
            rejected: number;
        };
        results: ImportRowResult[];
    }>;
    private applyDecision;
    resolve(manager: EntityManager, moderator: SessionUser, candidateId: number, decision: 'link' | 'new_product' | 'reject', variantId?: number): Promise<string>;
    private link;
    private createProduct;
    list(status?: MatchStatus): Promise<{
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
    loadPairs(): {
        left: {
            title: string;
            brand: string | null;
        };
        right: {
            title: string;
            brand: string | null;
        };
        isMatch: boolean;
    }[];
    private rowsFromCsv;
}
