import { Repository } from 'typeorm';
import type { BrandContext } from '../brand-access/brand-context.js';
import { Product } from '../entities/catalog.entities.js';
import { DemandEvent, OrderRecord } from '../entities/intelligence.entities.js';
import { PriceObservation } from '../entities/price-observation.entity.js';
import type { SimulateDto } from './dto/simulator.dto.js';
export declare class PricingSimulatorService {
    private readonly products;
    private readonly observations;
    private readonly events;
    private readonly orders;
    constructor(products: Repository<Product>, observations: Repository<PriceObservation>, events: Repository<DemandEvent>, orders: Repository<OrderRecord>);
    productOptions(ctx: BrandContext): Promise<{
        id: number;
        name: string;
        variant: string;
        currentPrice: number | null;
        hasSales: boolean;
    }[]>;
    dataset(ctx: BrandContext, productId: number, source: 'signals' | 'sales', now?: Date): Promise<{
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
