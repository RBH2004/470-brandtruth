import { businessRules } from './rules.config.js';
export function fitLogLog(data) {
    const usable = data.filter((p) => p.price > 0 && p.quantity > 0);
    if (usable.length < 3)
        return null;
    const xs = usable.map((p) => Math.log(p.price));
    const ys = usable.map((p) => Math.log(p.quantity));
    const n = usable.length;
    const mx = xs.reduce((s, v) => s + v, 0) / n;
    const my = ys.reduce((s, v) => s + v, 0) / n;
    let sxy = 0;
    let sxx = 0;
    let syy = 0;
    for (let i = 0; i < n; i += 1) {
        sxy += (xs[i] - mx) * (ys[i] - my);
        sxx += (xs[i] - mx) ** 2;
        syy += (ys[i] - my) ** 2;
    }
    if (sxx === 0)
        return null;
    const b = sxy / sxx;
    const a = my - b * mx;
    const r2 = syy === 0 ? 1 : (sxy * sxy) / (sxx * syy);
    return {
        elasticity: Math.round(b * 1000) / 1000,
        intercept: Math.round(a * 10000) / 10000,
        r2: Math.round(r2 * 1000) / 1000,
        points: n,
        warning: n < businessRules.minElasticityPoints
            ? `Only ${n} data points (at least ${businessRules.minElasticityPoints} are recommended), so treat this estimate with care.`
            : null,
    };
}
export function predictQuantity(model, price) {
    return Math.exp(model.intercept) * price ** model.elasticity;
}
export function describeElasticity(b) {
    if (b <= -1)
        return 'Elastic: demand reacts strongly to price; a price cut can raise revenue.';
    if (b < 0)
        return 'Inelastic: demand reacts weakly to price; a price rise can raise revenue.';
    return 'Demand did not fall when the price rose in this data, so the estimate is not reliable for pricing.';
}
//# sourceMappingURL=elasticity.js.map