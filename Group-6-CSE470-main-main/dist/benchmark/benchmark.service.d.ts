import { Repository } from 'typeorm';
import type { BrandContext } from '../brand-access/brand-context.js';
import { PlanService } from '../brand-access/plan.service.js';
import { PriceNormalizationService } from '../common/price-normalization.service.js';
import { Product } from '../entities/catalog.entities.js';
import { CompetitorTrack } from '../entities/intelligence.entities.js';
import { PriceObservation } from '../entities/price-observation.entity.js';
import type { TrackCompetitorDto } from './dto/benchmark.dto.js';
export declare class BenchmarkService {
    private readonly tracks;
    private readonly products;
    private readonly observations;
    private readonly normalization;
    private readonly plans;
    constructor(tracks: Repository<CompetitorTrack>, products: Repository<Product>, observations: Repository<PriceObservation>, normalization: PriceNormalizationService, plans: PlanService);
    overview(ctx: BrandContext): Promise<{
        usage: {
            tracked: number;
            limit: number;
            plan: string;
        };
        products: {
            id: number;
            name: string;
            category: string;
            ownPrice: number | null;
            index: number | null;
            competitors: {
                trackId: number;
                productId: number;
                name: string;
                brand: string;
                source: "manual" | "auto";
            }[];
        }[];
    }>;
    suggestions(ctx: BrandContext, ownProductId: number): Promise<{
        ownPrice: number | null;
        unitLabel: string | null;
        suggestions: {
            similarity: number;
            gapPercent: number;
            productId: number;
            name: string;
            brand: string;
            brandId: number;
            categoryId: number;
            price: number | null;
        }[];
        others: {
            productId: number;
            name: string;
            brand: string;
        }[];
    }>;
    track(ctx: BrandContext, dto: TrackCompetitorDto): Promise<{
        success: boolean;
        trackId: number;
    }>;
    untrack(ctx: BrandContext, trackId: number): Promise<{
        success: boolean;
    }>;
    benchmark(ctx: BrandContext, ownProductId: number, days?: number, now?: Date): Promise<{
        product: {
            id: number;
            name: string;
            category: string;
            unitLabel: string | null;
        };
        days: number;
        overall: {
            own: number | null;
            competitorAverage: number | null;
            index: number | null;
        };
        perChannel: {
            channel: string;
            own: number;
            competitorAverage: number | null;
            competitorsPriced: number;
            index: number | null;
        }[];
        competitors: {
            productId: number;
            name: string;
            brand: string;
            price: number | null;
            gapPercent: number | null;
        }[];
        series: {
            weekStart: string;
            own: number | null;
            competitors: number | null;
            index: number | null;
            gapPercent: number | null;
        }[];
    }>;
    private ownProduct;
    private comparableVariants;
    private currentPerUnit;
    private perUnitHistory;
}
