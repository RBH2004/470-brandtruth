import { Repository } from 'typeorm';
import { DemandEventService, type DemandActor } from '../analytics/demand-event.service.js';
import { PriceNormalizationService } from '../common/price-normalization.service.js';
import { Brand, Category, Channel, Product, Region } from '../entities/catalog.entities.js';
import { PriceObservation } from '../entities/price-observation.entity.js';
import type { SearchProductsDto } from './dto/search-products.dto.js';
export interface PriceRow {
    listingId: number;
    variantId: number;
    variant: string;
    store: string;
    storeId: number;
    channel: string;
    region: string;
    price: number;
    perUnit: number | null;
    perUnitLabel: string | null;
    date: string;
    verified: boolean;
    stale: boolean;
    brandDeclared: boolean;
}
export type ProductSummary = ReturnType<CatalogService['toSummary']>;
export declare class CatalogService {
    private readonly products;
    private readonly observations;
    private readonly categories;
    private readonly brands;
    private readonly channels;
    private readonly regions;
    private readonly normalization;
    private readonly demand?;
    constructor(products: Repository<Product>, observations: Repository<PriceObservation>, categories: Repository<Category>, brands: Repository<Brand>, channels: Repository<Channel>, regions: Repository<Region>, normalization: PriceNormalizationService, demand?: DemandEventService | undefined);
    search(filter?: SearchProductsDto, actor?: DemandActor): Promise<{
        id: number;
        slug: string;
        name: string;
        brand: string;
        category: string;
        channel: string;
        store: string;
        unit: string;
        bestVariant: string;
        currentPrice: number;
        originalPrice: number;
        bestPerUnit: number | null;
        perUnitLabel: string | null;
        verified: boolean;
        variants: {
            id: number;
            label: string;
        }[];
        prices: PriceRow[];
    }[]>;
    private recordSearch;
    sortResults(results: ProductSummary[], sort: 'unit' | 'price' | 'name'): ProductSummary[];
    getProductDetail(slug: string): Promise<{
        product: {
            id: number;
            slug: string;
            name: string;
            brand: string;
            category: string;
            channel: string;
            store: string;
            unit: string;
            bestVariant: string;
            currentPrice: number;
            originalPrice: number;
            bestPerUnit: number | null;
            perUnitLabel: string | null;
            verified: boolean;
            variants: {
                id: number;
                label: string;
            }[];
            prices: PriceRow[];
        };
        low: number | null;
        high: number | null;
        average: number | null;
        priceRows: PriceRow[];
    }>;
    toDetail(product: Product): {
        product: {
            id: number;
            slug: string;
            name: string;
            brand: string;
            category: string;
            channel: string;
            store: string;
            unit: string;
            bestVariant: string;
            currentPrice: number;
            originalPrice: number;
            bestPerUnit: number | null;
            perUnitLabel: string | null;
            verified: boolean;
            variants: {
                id: number;
                label: string;
            }[];
            prices: PriceRow[];
        };
        low: number | null;
        high: number | null;
        average: number | null;
        priceRows: PriceRow[];
    };
    findBySlug(slug: string): Promise<Product>;
    resolveVariant(productId: number, variantId?: number): Promise<{
        id: number;
        label: string;
    }>;
    getPriceHistory(productId: number, days: number, verifiedOnly?: boolean, variantId?: number): Promise<{
        price: number;
        date: string;
        store: string;
        channel: string;
        variant: string;
        verified: boolean;
    }[]>;
    getVerifiedHistoryBetween(variantId: number, from: Date, to: Date): Promise<{
        price: number;
        date: string;
        store: string;
        channel: string;
        verified: boolean;
    }[]>;
    getFilters(): Promise<{
        categories: string[];
        brands: string[];
        channels: string[];
        regions: string[];
        sorts: string[];
    }>;
    toSummary(product: Product, rowFilter?: (row: PriceRow) => boolean): {
        id: number;
        slug: string;
        name: string;
        brand: string;
        category: string;
        channel: string;
        store: string;
        unit: string;
        bestVariant: string;
        currentPrice: number;
        originalPrice: number;
        bestPerUnit: number | null;
        perUnitLabel: string | null;
        verified: boolean;
        variants: {
            id: number;
            label: string;
        }[];
        prices: PriceRow[];
    };
}
