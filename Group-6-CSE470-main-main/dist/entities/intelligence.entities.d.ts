import { type Relation } from 'typeorm';
import { Listing, Product, ProductVariant } from './catalog.entities.js';
export interface FeedRowReport {
    line: number;
    sku: string;
    status: 'imported' | 'updated' | 'unchanged' | 'rejected';
    reason?: string;
}
export declare class PriceFeedUpload {
    id: number;
    brandId: number;
    uploadedById: number;
    fileName: string;
    totalRows: number;
    importedRows: number;
    updatedRows: number;
    rejectedRows: number;
    report: FeedRowReport[];
    createdAt: Date;
}
export declare class OfficialPrice {
    id: number;
    brandId: number;
    listingId: number;
    listing: Relation<Listing>;
    price: number;
    uploadId: number;
    updatedAt: Date;
}
export declare class CompetitorTrack {
    id: number;
    brandId: number;
    ownProductId: number;
    ownProduct: Relation<Product>;
    competitorProductId: number;
    competitorProduct: Relation<Product>;
    source: 'manual' | 'auto';
    createdAt: Date;
}
export declare class MapRule {
    id: number;
    brandId: number;
    variantId: number;
    variant: Relation<ProductVariant>;
    minAdvertisedPrice: number | null;
    msrp: number | null;
    active: boolean;
    createdAt: Date;
    updatedAt: Date;
}
export declare enum ViolationStatus {
    New = "New",
    Acknowledged = "Acknowledged",
    Resolved = "Resolved"
}
export declare class MapViolation {
    id: number;
    brandId: number;
    ruleId: number;
    rule: Relation<MapRule>;
    listingId: number;
    listing: Relation<Listing>;
    kind: 'below_map' | 'above_msrp';
    observedPrice: number;
    threshold: number;
    status: ViolationStatus;
    firstSeenAt: Date;
    lastSeenAt: Date;
    stillBreaking: boolean;
    note: string | null;
    acknowledgedAt: Date | null;
    resolvedAt: Date | null;
}
export type DemandEventType = 'search' | 'product_view' | 'watchlist_add' | 'alert_trigger';
export declare class DemandEvent {
    id: number;
    type: DemandEventType;
    productId: number | null;
    categoryId: number | null;
    regionId: number | null;
    query: string | null;
    actorKey: string;
    createdAt: Date;
}
export declare class OrderUpload {
    id: number;
    brandId: number;
    uploadedById: number;
    fileName: string;
    acceptedRows: number;
    rejectedRows: number;
    report: Array<{
        line: number;
        reason: string;
    }>;
    createdAt: Date;
}
export declare class OrderRecord {
    id: number;
    uploadId: number;
    upload: Relation<OrderUpload>;
    brandId: number;
    customerHash: string;
    productId: number;
    product: Relation<Product>;
    orderDate: Date;
    amount: number;
    quantity: number;
}
