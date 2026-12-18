import { type BrandContext } from '../brand-access/brand-context.js';
import { TrendQueryDto } from './dto/market-trends.dto.js';
import { MarketTrendService } from './market-trends.service.js';
export declare class MarketTrendController {
    private readonly trends;
    constructor(trends: MarketTrendService);
    dashboard(ctx: BrandContext, query: TrendQueryDto): Promise<{
        filters: {
            from: string;
            to: string;
            region: string;
            category: string;
        };
        options: {
            regions: string[];
            categories: string[];
        };
        totals: {
            searches: number | null;
            productViews: number | null;
            watchlistAdds: number | null;
            alertTriggers: number | null;
            customers: number | null;
        };
        weekly: Record<string, unknown>[];
        categories: {
            categoryId: number;
            category: string;
            priceChangePercent: number | null;
            variantsCompared: number;
            searches: number | null;
            productViews: number | null;
            watchlistAdds: number | null;
            alertTriggers: number | null;
            customers: number | null;
            suppressed: boolean;
        }[];
        privacyNote: string;
    }>;
    export(ctx: BrandContext, query: TrendQueryDto): Promise<string>;
}
