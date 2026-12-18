export declare class SearchProductsDto {
    q?: string;
    category?: string;
    brand?: string;
    channel?: string;
    region?: string;
    minPrice?: number;
    maxPrice?: number;
    verifiedOnly?: boolean;
    sort?: 'unit' | 'price' | 'name';
}
export declare class PriceHistoryQueryDto {
    days?: 30 | 90;
    variantId?: number;
}
