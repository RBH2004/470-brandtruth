export declare class ListingRowDto {
    title: string;
    brand?: string;
    gtin?: string;
    category?: string;
    pack?: string;
    store: string;
    price?: number;
}
export declare class PreviewMatchDto {
    title: string;
    brand?: string;
    gtin?: string;
}
export declare class ImportListingsDto {
    rows?: ListingRowDto[];
    csv?: string;
}
