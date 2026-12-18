import { DemandEventService, type DemandActor } from '../analytics/demand-event.service.js';
import { CatalogService } from './catalog.service.js';
export declare class PriceAnalyticsService {
    private readonly catalog;
    private readonly demand?;
    constructor(catalog: CatalogService, demand?: DemandEventService | undefined);
    getHistory(slug: string, days?: number, variantId?: number): Promise<{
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
    getProductPage(slug: string, actor?: DemandActor): Promise<{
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
    buyTimingFor(productId: number, variant: {
        id: number;
        listings?: Array<{
            currentPrice: number | null;
            lastVerified: boolean;
        }>;
    }): Promise<import("../common/price-analytics.js").BuyTiming>;
}
