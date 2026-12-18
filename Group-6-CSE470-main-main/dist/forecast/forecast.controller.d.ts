import type { SessionUser } from '../auth/session-user.js';
import { ForecastService } from './forecast.service.js';
export declare class ForecastController {
    private readonly forecasts;
    constructor(forecasts: ForecastService);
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
    refresh(user: SessionUser): Promise<{
        forecast: number;
        skipped: number;
        engine: "rules" | "ml";
        generatedAt: Date;
    }>;
}
