import { type Relation } from 'typeorm';
export declare class Brand {
    id: number;
    name: string;
    verified: boolean;
    officialDomain: string | null;
    verifiedAt: Date | null;
    products: Relation<Product[]>;
}
export declare class Category {
    id: number;
    name: string;
    active: boolean;
    products: Relation<Product[]>;
}
export declare class Unit {
    id: number;
    code: string;
    name: string;
    dimension: 'mass' | 'volume' | 'count';
    toBase: number;
    active: boolean;
}
export declare class Product {
    id: number;
    slug: string;
    name: string;
    description: string | null;
    brandId: number;
    brand: Relation<Brand>;
    categoryId: number;
    category: Relation<Category>;
    variants: Relation<ProductVariant[]>;
    createdAt: Date;
}
export declare class ProductVariant {
    id: number;
    productId: number;
    product: Relation<Product>;
    label: string;
    quantity: number;
    unitId: number;
    unit: Relation<Unit>;
    sku: string | null;
    gtin: string | null;
    msrp: number | null;
    listings: Relation<Listing[]>;
}
export declare class Region {
    id: number;
    name: string;
    active: boolean;
}
export declare class Channel {
    id: number;
    name: string;
    kind: 'online' | 'in_store';
    active: boolean;
}
export declare class Store {
    id: number;
    name: string;
    channelId: number;
    channel: Relation<Channel>;
    regionId: number;
    region: Relation<Region>;
    deliveryFee: number;
    brandId: number | null;
    active: boolean;
    listings: Relation<Listing[]>;
}
export declare class Listing {
    id: number;
    variantId: number;
    variant: Relation<ProductVariant>;
    storeId: number;
    store: Relation<Store>;
    currentPrice: number | null;
    lastObservedAt: Date | null;
    lastVerified: boolean;
    lastSource: string | null;
}
