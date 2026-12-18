import { type BrandContext } from '../brand-access/brand-context.js';
import { BenchmarkService } from './benchmark.service.js';
import { BenchmarkQueryDto, TrackCompetitorDto } from './dto/benchmark.dto.js';
export declare class BenchmarkController {
    private readonly benchmark;
    constructor(benchmark: BenchmarkService);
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
    suggestions(ctx: BrandContext, id: number): Promise<{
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
    detail(ctx: BrandContext, id: number, query: BenchmarkQueryDto): Promise<{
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
    track(ctx: BrandContext, dto: TrackCompetitorDto): Promise<{
        success: boolean;
        trackId: number;
    }>;
    untrack(ctx: BrandContext, trackId: number): Promise<{
        success: boolean;
    }>;
}
