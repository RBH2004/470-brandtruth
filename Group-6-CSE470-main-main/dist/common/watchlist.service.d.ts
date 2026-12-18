export interface AlertRuleInput {
    targetPrice: number | null;
    percentageDrop: number | null;
    baselinePrice: number | null;
    triggered: boolean;
    active: boolean;
}
export type AlertDecision = 'fire' | 'rearm' | 'none';
export declare class WatchlistService {
    threshold(alert: Pick<AlertRuleInput, 'targetPrice' | 'percentageDrop' | 'baselinePrice'>): number | null;
    decide(alert: AlertRuleInput, verifiedPrice: number | null): AlertDecision;
    checkPrice<T extends AlertRuleInput>(alert: T, verifiedPrice: number | null): T & {
        lastTriggeredAt?: Date | null;
    };
}
