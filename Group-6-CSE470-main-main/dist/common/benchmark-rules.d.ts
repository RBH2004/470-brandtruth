export declare const round1: (n: number) => number;
export declare const mean: (values: number[]) => number | null;
export declare function priceIndex(ownPrice: number | null, competitorPrices: number[]): number | null;
export interface EquivalentCandidate {
    productId: number;
    name: string;
    brand: string;
    brandId: number;
    categoryId: number;
    price: number | null;
}
export declare function suggestEquivalents(own: {
    productId: number;
    brandId: number;
    categoryId: number;
    price: number | null;
}, candidates: EquivalentCandidate[], limit?: number): {
    similarity: number;
    gapPercent: number;
    productId: number;
    name: string;
    brand: string;
    brandId: number;
    categoryId: number;
    price: number | null;
}[];
export interface DatedPrice {
    date: Date;
    price: number;
}
export declare function weeklyIndexSeries(own: DatedPrice[], competitors: DatedPrice[], from: Date, to: Date): {
    weekStart: string;
    own: number | null;
    competitors: number | null;
    index: number | null;
    gapPercent: number | null;
}[];
