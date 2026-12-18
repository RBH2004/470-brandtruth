import { businessRules } from './rules.config.js';
export function percentile(values, p) {
    if (values.length === 0)
        return null;
    const sorted = [...values].sort((a, b) => a - b);
    const rank = (p / 100) * (sorted.length - 1);
    const lower = Math.floor(rank);
    const upper = Math.ceil(rank);
    const value = sorted[lower] + (sorted[upper] - sorted[lower]) * (rank - lower);
    return Math.round(value * 100) / 100;
}
export function priceStats(values) {
    if (values.length === 0)
        return null;
    const sum = values.reduce((total, value) => total + value, 0);
    return {
        low: Math.min(...values),
        high: Math.max(...values),
        mean: Math.round((sum / values.length) * 100) / 100,
        count: values.length,
    };
}
export function buyTiming(history, currentPrice, windowDays = businessRules.buyTimingWindowDays) {
    const base = { currentPrice, observations: history.length, windowDays };
    if (history.length < businessRules.minObservationsForStats || currentPrice === null) {
        return {
            ...base,
            label: 'Not enough data',
            p25: null,
            p75: null,
            message: `Needs at least ${businessRules.minObservationsForStats} verified prices in the last ${windowDays} days and a current verified price.`,
        };
    }
    const p25 = percentile(history, businessRules.buyTimingLowPercentile);
    const p75 = percentile(history, businessRules.buyTimingHighPercentile);
    if (currentPrice <= p25) {
        return { ...base, label: 'Good', p25, p75, message: `Current price is at or below the ${windowDays}-day 25th percentile (৳${p25}).` };
    }
    if (currentPrice >= p75) {
        return { ...base, label: 'High', p25, p75, message: `Current price is at or above the ${windowDays}-day 75th percentile (৳${p75}).` };
    }
    return { ...base, label: 'Fair', p25, p75, message: `Current price is between the 25th (৳${p25}) and 75th (৳${p75}) percentiles.` };
}
export function isStale(channelKind, observedAt, now = new Date()) {
    if (!observedAt)
        return true;
    const limit = channelKind === 'online' ? businessRules.staleDays.online : businessRules.staleDays.inStore;
    return now.getTime() - observedAt.getTime() > limit * 24 * 60 * 60 * 1000;
}
//# sourceMappingURL=price-analytics.js.map