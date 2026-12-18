export interface PriceHistoryEntry {
    price: number;
    date: string;
    channel: string;
    store?: string;
    verified?: boolean;
}
export interface DiscountEvaluationResult {
    verdict: 'Genuine' | 'Inflated' | 'Insufficient data';
    highestVerifiedPrice: number | null;
    highestVerifiedDate: string | null;
    highestVerifiedChannel: string | null;
    highestVerifiedStore: string | null;
    verifiedObservations: number;
    windowDays: number;
    claimedDiscountPercent: number;
    message: string;
}
export declare class DiscountCheckService {
    evaluate(claimedOriginalPrice: number, currentPrice: number, history: PriceHistoryEntry[], now?: Date): DiscountEvaluationResult;
}
