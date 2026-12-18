import { businessRules } from './rules.config.js';
const DAY_MS = 24 * 60 * 60 * 1000;
export const round1 = (n) => Math.round(n * 10) / 10;
export const mean = (values) => (values.length ? values.reduce((s, v) => s + v, 0) / values.length : null);
export function priceIndex(ownPrice, competitorPrices) {
    const avg = mean(competitorPrices);
    if (ownPrice === null || avg === null || avg === 0)
        return null;
    return round1((ownPrice / avg) * 100);
}
export function suggestEquivalents(own, candidates, limit = 5) {
    if (own.price === null)
        return [];
    const band = businessRules.autoMatchPriceBand;
    return candidates
        .filter((c) => c.brandId !== own.brandId && c.categoryId === own.categoryId && c.price !== null)
        .map((c) => ({ ...c, gapPercent: round1(((c.price - own.price) / own.price) * 100) }))
        .filter((c) => Math.abs(c.gapPercent) <= band * 100)
        .sort((a, b) => Math.abs(a.gapPercent) - Math.abs(b.gapPercent))
        .slice(0, limit)
        .map((c) => ({ ...c, similarity: round1(100 - Math.abs(c.gapPercent)) }));
}
export function weeklyIndexSeries(own, competitors, from, to) {
    const series = [];
    for (let start = from.getTime(); start < to.getTime(); start += 7 * DAY_MS) {
        const end = Math.min(start + 7 * DAY_MS, to.getTime() + 1);
        const inBucket = (p) => p.date.getTime() >= start && p.date.getTime() < end;
        const o = mean(own.filter(inBucket).map((p) => p.price));
        const c = mean(competitors.filter(inBucket).map((p) => p.price));
        const index = o !== null && c !== null ? priceIndex(o, [c]) : null;
        series.push({
            weekStart: new Date(start).toISOString().slice(0, 10),
            own: o === null ? null : Math.round(o),
            competitors: c === null ? null : Math.round(c),
            index,
            gapPercent: index === null ? null : round1(index - 100),
        });
    }
    return series;
}
//# sourceMappingURL=benchmark-rules.js.map