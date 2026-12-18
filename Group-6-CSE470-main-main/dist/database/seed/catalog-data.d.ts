export type StoreGroup = 'electronics' | 'grocery';
export interface VariantTemplate {
    label: string;
    quantity: number;
    unit: string;
    factor: number;
}
export interface CategorySeed {
    name: string;
    group: StoreGroup;
    trendPer6Months: number;
    variants: VariantTemplate[];
    products: Array<[brand: string, name: string, basePrice: number]>;
}
export declare const units: ({
    code: string;
    name: string;
    dimension: "mass";
    toBase: number;
} | {
    code: string;
    name: string;
    dimension: "volume";
    toBase: number;
} | {
    code: string;
    name: string;
    dimension: "count";
    toBase: number;
})[];
export declare const regions: string[];
export declare const channels: ({
    name: string;
    kind: "online";
} | {
    name: string;
    kind: "in_store";
})[];
export interface StoreSeed {
    name: string;
    channel: string;
    region: string;
    deliveryFee: number;
    group: StoreGroup;
    brand?: string;
    priceLevel: number;
}
export declare const stores: StoreSeed[];
export declare const categories: CategorySeed[];
