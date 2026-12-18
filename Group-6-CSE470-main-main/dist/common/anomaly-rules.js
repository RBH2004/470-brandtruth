import { businessRules } from './rules.config.js';
export function zScore(price, history) {
    const points = history.length;
    if (points < businessRules.anomalyMinPoints)
        return { z: null, mean: null, stdDev: null, points, outlier: false };
    const mean = history.reduce((s, p) => s + p, 0) / points;
    const variance = history.reduce((s, p) => s + (p - mean) ** 2, 0) / points;
    const stdDev = Math.max(Math.sqrt(variance), mean * 0.01);
    const z = (price - mean) / stdDev;
    const r = (x) => Math.round(x * 100) / 100;
    return { z: r(z), mean: r(mean), stdDev: r(stdDev), points, outlier: Math.abs(z) > businessRules.anomalyZThreshold };
}
export function outlierSeverity(z) {
    const a = Math.abs(z ?? 0);
    if (a > 8)
        return 4;
    if (a > 5)
        return 3;
    if (a > businessRules.anomalyZThreshold)
        return 2;
    return 1;
}
export function detectBursts(submissions) {
    const byUser = new Map();
    for (const s of submissions)
        byUser.set(s.userId, [...(byUser.get(s.userId) ?? []), s.createdAt]);
    const hour = 60 * 60 * 1000;
    const results = [];
    for (const [userId, dates] of byUser) {
        const sorted = dates.map((d) => d.getTime()).sort((a, b) => a - b);
        let best = { count: 0, start: 0, end: 0 };
        let left = 0;
        for (let right = 0; right < sorted.length; right += 1) {
            while (sorted[right] - sorted[left] >= hour)
                left += 1;
            const count = right - left + 1;
            if (count > best.count)
                best = { count, start: sorted[left], end: sorted[right] };
        }
        if (best.count > businessRules.burstMaxPerHour) {
            results.push({ userId, count: best.count, windowStart: new Date(best.start), windowEnd: new Date(best.end) });
        }
    }
    return results;
}
export function findCollusionPairs(confirms) {
    const counts = new Map();
    for (const c of confirms) {
        if (c.voterId === c.authorId)
            continue;
        const key = `${c.voterId}>${c.authorId}`;
        counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    const pairs = [];
    const seen = new Set();
    for (const key of counts.keys()) {
        const [a, b] = key.split('>').map(Number);
        const pairKey = a < b ? `${a}-${b}` : `${b}-${a}`;
        if (seen.has(pairKey))
            continue;
        seen.add(pairKey);
        const [userA, userB] = a < b ? [a, b] : [b, a];
        const aConfirmedB = counts.get(`${userA}>${userB}`) ?? 0;
        const bConfirmedA = counts.get(`${userB}>${userA}`) ?? 0;
        const total = aConfirmedB + bConfirmedA;
        if (aConfirmedB > 0 && bConfirmedA > 0 && total >= businessRules.collusionMinMutualConfirms) {
            pairs.push({ userA, userB, aConfirmedB, bConfirmedA, total });
        }
    }
    return pairs;
}
//# sourceMappingURL=anomaly-rules.js.map