export type MatchDecision = 'auto' | 'review' | 'new';
export interface MatchSide {
    title: string;
    brand?: string | null;
}
export interface SimilarityBreakdown {
    score: number;
    title: number;
    brand: number;
    specs: number;
    modelConflict: boolean;
}
export declare function tokenize(text: string): string[];
export declare function cosine(a: Map<string, number>, b: Map<string, number>): number;
export declare function similarity(left: MatchSide, right: MatchSide): SimilarityBreakdown;
export declare function decideMatch(score: number, gtinMatched?: boolean): MatchDecision;
export declare function isValidGtin(gtin: string | null | undefined): boolean;
export interface CatalogEntry {
    variantId: number;
    productId: number;
    title: string;
    brand: string;
    gtin: string | null;
}
export interface BestMatch {
    entry: CatalogEntry | null;
    method: 'gtin' | 'text' | 'none';
    breakdown: SimilarityBreakdown | null;
    decision: MatchDecision;
}
export declare function findBestMatch(incoming: MatchSide & {
    gtin?: string | null;
}, catalog: CatalogEntry[]): BestMatch;
export declare function evaluatePairs(pairs: Array<{
    left: MatchSide;
    right: MatchSide;
    isMatch: boolean;
}>): {
    pairs: number;
    truePositives: number;
    falsePositives: number;
    falseNegatives: number;
    sentToReview: number;
    precision: number | null;
    recall: number | null;
};
