import { type BrandContext } from '../brand-access/brand-context.js';
import { SimulateDto } from './dto/simulator.dto.js';
import { PricingSimulatorService } from './pricing-simulator.service.js';
export declare class PricingSimulatorController {
    private readonly simulator;
    constructor(simulator: PricingSimulatorService);
    products(ctx: BrandContext): Promise<{
        id: number;
        name: string;
        variant: string;
        currentPrice: number | null;
        hasSales: boolean;
    }[]>;
    simulate(ctx: BrandContext, dto: SimulateDto): Promise<{
        model: {
            interpretation: string;
            elasticity: number;
            intercept: number;
            r2: number;
            points: number;
            warning: string | null;
        };
        current: {
            price: number;
            demand: number;
            revenue: number;
        };
        scenario: {
            price: number;
            demand: number;
            revenue: number;
            priceChangePercent: number | null;
            demandChangePercent: number | null;
            revenueChangePercent: number | null;
        };
        curve: {
            price: number;
            demand: number;
            revenue: number;
        }[];
        unit: string;
        product: {
            id: number;
            name: string;
        };
        source: "signals" | "sales";
        points: {
            weekStart: string;
            price: number;
            quantity: number;
        }[];
    }>;
}
