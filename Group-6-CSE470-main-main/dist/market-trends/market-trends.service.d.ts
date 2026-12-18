import { Repository } from 'typeorm';
import type { BrandContext } from '../brand-access/brand-context.js';
import { PlanService } from '../brand-access/plan.service.js';
import { Category, Region } from '../entities/catalog.entities.js';
import { DemandEvent } from '../entities/intelligence.entities.js';
import { PriceObservation } from '../entities/price-observation.entity.js';
import type { TrendQueryDto } from './dto/market-trends.dto.js';
export declare class MarketTrendService {
    private readonly events;
    private readonly observations;
    private readonly categories;
    private readonly regions;
    private readonly plans;
    constructor(events: Repository<DemandEvent>, observations: Repository<PriceObservation>, categories: Repository<Category>, regions: Repository<Region>, plans: PlanService);
    dashboard(_ctx: BrandContext, query: TrendQueryDto, now?: Date): Promise<{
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
    exportCsv(ctx: BrandContext, query: TrendQueryDto): Promise<string>;
    private resolveFilters;
    private loadEvents;
    private loadObservations;
    private priceMovement;
    private totals;
    private weekly;
}
