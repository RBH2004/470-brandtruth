import type { SessionUser } from '../auth/session-user.js';
import { CatalogService } from './catalog.service.js';
import { ChannelGapService } from './channel-gap.service.js';
import { NormalizeOfferDto } from './dto/normalize.dto.js';
import { PriceHistoryQueryDto, SearchProductsDto } from './dto/search-products.dto.js';
import { PriceAnalyticsService } from './price-analytics.service.js';
export declare class CatalogController {
    private readonly catalog;
    private readonly analytics;
    private readonly channelGap;
    constructor(catalog: CatalogService, analytics: PriceAnalyticsService, channelGap: ChannelGapService);
    search(query: SearchProductsDto, user?: SessionUser, ip?: string): Promise<{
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
        prices: import("./catalog.service.js").PriceRow[];
    }[]>;
    filters(): Promise<{
        categories: string[];
        brands: string[];
        channels: string[];
        regions: string[];
        sorts: string[];
    }>;
    detail(slug: string, user?: SessionUser, ip?: string): Promise<{
        buyTiming: import("../common/price-analytics.js").BuyTiming | null;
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
            prices: import("./catalog.service.js").PriceRow[];
        };
        low: number | null;
        high: number | null;
        average: number | null;
        priceRows: import("./catalog.service.js").PriceRow[];
    }>;
    history(slug: string, query: PriceHistoryQueryDto): Promise<{
        product: {
            id: number;
            slug: string;
            name: string;
            brand: string;
        };
        variant: {
            id: number;
            label: string;
        };
        variants: {
            id: number;
            label: string;
        }[];
        windowDays: number;
        points: {
            date: string;
            price: number;
            store: string;
            channel: string;
        }[];
        overall: import("../common/price-analytics.js").PriceStats | null;
        channels: {
            low: number;
            high: number;
            mean: number;
            count: number;
            channel: string;
        }[];
        enoughData: boolean;
        buyTiming: import("../common/price-analytics.js").BuyTiming;
    }>;
    channelGapFor(slug: string): Promise<{
        product: {
            id: number;
            name: string;
            slug: string;
        };
        windowDays: number;
        method: string;
        variants: {
            onlineMedian: number | null;
            onlinePoints: number;
            regions: import("../common/reconciliation.js").RegionGap[];
            variantId: number;
            label: string;
            unit: string;
            stores: {
                store: string;
                channel: string;
                channelKind: "online" | "in_store";
                region: string;
                shelfPrice: number;
                deliveryFee: number;
                effectivePrice: number;
                observedAt: Date;
            }[];
        }[];
    }>;
    normalize(dto: NormalizeOfferDto): {
        pack: {
            count: number;
            amount: number;
            unit: string;
        };
        totalQuantity: number;
        unit: string;
        vatAdded: number;
        deliveryFee: number;
        total: number;
        perUnit: number;
        perUnitLabel: string;
        explanation: string;
    };
}
