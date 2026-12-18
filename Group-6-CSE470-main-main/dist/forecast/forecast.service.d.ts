import { DataSource } from 'typeorm';
import { AuditService } from '../audit/audit.service.js';
import { MlClient } from '../ml/ml.client.js';
export declare const DIRECTION_LABELS: {
    readonly likely_to_drop: "Likely to drop";
    readonly stable: "Stable";
    readonly likely_to_rise: "Likely to rise";
};
export declare class ForecastService {
    private readonly dataSource;
    private readonly ml?;
    private readonly audit?;
    private readonly logger;
    constructor(dataSource: DataSource, ml?: MlClient | undefined, audit?: AuditService | undefined);
    scheduledRefresh(): Promise<void>;
    observationsByVariant(now?: Date, variantIds?: number[], days?: number): Promise<Map<number, Array<{
        date: Date;
        price: number;
    }>>>;
    refreshAll(actor?: {
        id: number;
        role: string;
    }): Promise<{
        forecast: number;
        skipped: number;
        engine: "rules" | "ml";
        generatedAt: Date;
    }>;
    forProduct(slug: string): Promise<{
        productId: number;
        horizonDays: 14;
        minObservations: 30;
        variants: ({
            variantId: number;
            label: string;
            eligible: boolean;
            direction: "likely_to_drop" | "stable" | "likely_to_rise";
            directionLabel: "Likely to drop" | "Stable" | "Likely to rise";
            currentPrice: number;
            predictedPrice: number;
            expectedChangePct: number;
            mape: number | null;
            observations: number;
            engine: string;
            generatedAt: Date;
            points: {
                day: string;
                price: number;
            }[];
            history: {
                day: string;
                price: number;
            }[];
            reason?: undefined;
        } | {
            variantId: number;
            label: string;
            eligible: boolean;
            observations: number;
            reason: string;
            direction?: undefined;
            directionLabel?: undefined;
            currentPrice?: undefined;
            predictedPrice?: undefined;
            expectedChangePct?: undefined;
            mape?: undefined;
            engine?: undefined;
            generatedAt?: undefined;
            points?: undefined;
            history?: undefined;
        })[];
    }>;
    summary(): Promise<{
        variants: number;
        averageMape: number | null;
        medianMape: number | null;
        byDirection: {
            likely_to_drop: number;
            stable: number;
            likely_to_rise: number;
        };
        engine: string;
        generatedAt: Date;
        model: string;
        horizonDays: 14;
        backtestDays: 14;
    }>;
    private verifiedCounts;
}
