export type ForecastDirection = 'likely_to_drop' | 'stable' | 'likely_to_rise';
export declare const ALPHA = 0.3;
export declare const BETA = 0.1;
export declare function dailySeries(points: Array<{
    date: Date;
    price: number;
}>): Array<{
    day: string;
    price: number;
}>;
export declare function holtFit(values: number[], alpha?: number, beta?: number): {
    level: number;
    trend: number;
};
export declare function holtForecast(values: number[], horizon: number): number[];
export declare function mape(actual: number[], predicted: number[]): number;
export declare function directionOf(changePct: number): ForecastDirection;
export interface ForecastResult {
    eligible: boolean;
    observations: number;
    reason?: string;
    direction?: ForecastDirection;
    currentPrice?: number;
    predictedPrice?: number;
    expectedChangePct?: number;
    mape?: number | null;
    horizonDays?: number;
    points?: Array<{
        day: string;
        price: number;
    }>;
}
export declare function forecastFromObservations(observations: Array<{
    date: Date;
    price: number;
}>, horizon?: 14): ForecastResult;
