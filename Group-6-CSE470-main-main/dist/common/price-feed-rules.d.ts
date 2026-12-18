export interface FeedLookups {
    skus: Map<string, number>;
    channels: Set<string>;
    stores: Map<string, {
        id: number;
        channel: string;
    }>;
    brandStoreId: number | null;
}
export interface FeedRowOk {
    ok: true;
    variantId: number;
    storeId: number;
    price: number;
    sku: string;
}
export interface FeedRowError {
    ok: false;
    reason: string;
}
export declare const REQUIRED_FEED_COLUMNS: string[];
export declare function validateFeedRow(values: Record<string, string>, lookups: FeedLookups): FeedRowOk | FeedRowError;
