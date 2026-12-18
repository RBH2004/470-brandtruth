import { businessRules } from './rules.config.js';
const DAY_MS = 24 * 60 * 60 * 1000;
export const ALPHA = 0.3;
export const BETA = 0.1;
export function dailySeries(points) {
    if (points.length === 0)
        return [];
    const byDay = new Map();
    for (const p of points) {
        const day = p.date.toISOString().slice(0, 10);
        byDay.set(day, [...(byDay.get(day) ?? []), p.price]);
    }
    const days = [...byDay.keys()].sort();
    const median = (xs) => {
        const s = [...xs].sort((a, b) => a - b);
        const m = Math.floor(s.length / 2);
        return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
    };
    const out = [];
    let cursor = new Date(`${days[0]}T00:00:00Z`).getTime();
    const end = new Date(`${days[days.length - 1]}T00:00:00Z`).getTime();
    let last = median(byDay.get(days[0]));
    for (; cursor <= end; cursor += DAY_MS) {
        const day = new Date(cursor).toISOString().slice(0, 10);
        if (byDay.has(day))
            last = median(byDay.get(day));
        out.push({ day, price: last });
    }
    return out;
}
export function holtFit(values, alpha = ALPHA, beta = BETA) {
    let level = values[0];
    let trend = values.length > 1 ? values[1] - values[0] : 0;
    for (let i = 1; i < values.length; i += 1) {
        const previous = level;
        level = alpha * values[i] + (1 - alpha) * (level + trend);
        trend = beta * (level - previous) + (1 - beta) * trend;
    }
    return { level, trend };
}
export function holtForecast(values, horizon) {
    const { level, trend } = holtFit(values);
    return Array.from({ length: horizon }, (_, h) => level + (h + 1) * trend);
}
export function mape(actual, predicted) {
    const n = Math.min(actual.length, predicted.length);
    if (n === 0)
        return 0;
    let sum = 0;
    for (let i = 0; i < n; i += 1)
        sum += Math.abs((actual[i] - predicted[i]) / actual[i]);
    return Math.round((sum / n) * 10000) / 100;
}
export function directionOf(changePct) {
    if (changePct > businessRules.forecastStableBandPct)
        return 'likely_to_rise';
    if (changePct < -businessRules.forecastStableBandPct)
        return 'likely_to_drop';
    return 'stable';
}
export function forecastFromObservations(observations, horizon = businessRules.forecastHorizonDays) {
    const count = observations.length;
    if (count < businessRules.forecastMinObservations) {
        return { eligible: false, observations: count, reason: `Needs at least ${businessRules.forecastMinObservations} verified observations (has ${count}).` };
    }
    const daily = dailySeries(observations);
    const series = daily.map((d) => d.price);
    const lastDay = daily.at(-1).day;
    const forecast = holtForecast(series, horizon);
    const holdout = businessRules.forecastBacktestDays;
    const backtest = series.length > holdout * 2 ? mape(series.slice(-holdout), holtForecast(series.slice(0, -holdout), holdout)) : null;
    const current = series.at(-1);
    const predicted = forecast.at(-1);
    const changePct = Math.round(((predicted - current) / current) * 1000) / 10;
    const start = new Date(`${lastDay}T00:00:00Z`).getTime();
    return {
        eligible: true,
        observations: count,
        direction: directionOf(changePct),
        currentPrice: Math.round(current),
        predictedPrice: Math.round(predicted),
        expectedChangePct: changePct,
        mape: backtest,
        horizonDays: horizon,
        points: forecast.map((price, i) => ({ day: new Date(start + (i + 1) * DAY_MS).toISOString().slice(0, 10), price: Math.round(price) })),
    };
}
//# sourceMappingURL=forecast.js.map