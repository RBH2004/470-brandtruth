export type BuyTimingLabel = 'Good' | 'Fair' | 'High' | 'Not enough data';
export interface BuyTiming {
    label: BuyTimingLabel;
    currentPrice: number | null;
    p25: number | null;
    p75: number | null;
    observations: number;
    windowDays: number;
    message: string;
}
export interface PriceStats {
    low: number;
    high: number;
    mean: number;
    count: number;
}
export declare function percentile(values: number[], p: number): number | null;
export declare function priceStats(values: number[]): PriceStats | null;
export declare function buyTiming(history: number[], currentPrice: number | null, windowDays?: number): BuyTiming;
export declare function isStale(channelKind: 'online' | 'in_store', observedAt: Date | null, now?: Date): boolean;
