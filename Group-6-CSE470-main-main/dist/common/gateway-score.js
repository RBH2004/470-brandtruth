import { businessRules } from './rules.config.js';
const DAY_MS = 24 * 60 * 60 * 1000;
const r4 = (n) => Math.round(n * 10000) / 10000;
export function computeGatewayScores(lines, repeatWindowDays = businessRules.gatewayRepeatWindowDays) {
    const byCustomer = new Map();
    lines.forEach((line) => byCustomer.set(line.customer, [...(byCustomer.get(line.customer) ?? []), line]));
    const totalCustomers = byCustomer.size;
    if (totalCustomers === 0)
        return [];
    const acc = new Map();
    for (const orders of byCustomer.values()) {
        const sorted = orders.map((o, i) => ({ o, i })).sort((a, b) => a.o.date.getTime() - b.o.date.getTime() || a.i - b.i).map((x) => x.o);
        const first = sorted[0];
        const limit = first.date.getTime() + repeatWindowDays * DAY_MS;
        const followOns = sorted.slice(1).filter((o) => o.date.getTime() <= limit);
        const entry = acc.get(first.productId) ?? { firstBuyers: 0, repeaters: 0, followOnTotal: 0, paths: new Map() };
        entry.firstBuyers += 1;
        if (followOns.length > 0) {
            entry.repeaters += 1;
            entry.followOnTotal += followOns.reduce((s, o) => s + o.amount, 0);
        }
        const next = sorted.slice(1).find((o) => o.productId !== first.productId);
        if (next)
            entry.paths.set(next.productId, (entry.paths.get(next.productId) ?? 0) + 1);
        acc.set(first.productId, entry);
    }
    const rows = [...acc.entries()].map(([productId, a]) => ({
        productId,
        firstBuyers: a.firstBuyers,
        firstPurchaseShare: a.firstBuyers / totalCustomers,
        repeatRate: a.repeaters / a.firstBuyers,
        avgFollowOnSpend: a.repeaters ? a.followOnTotal / a.repeaters : 0,
        paths: [...a.paths.entries()].map(([toProductId, customers]) => ({ toProductId, customers })).sort((x, y) => y.customers - x.customers).slice(0, 3),
    }));
    const maxFollowOn = Math.max(...rows.map((r) => r.avgFollowOnSpend), 0);
    return rows
        .map((r) => {
        const normalizedFollowOn = maxFollowOn > 0 ? r.avgFollowOnSpend / maxFollowOn : 0;
        return {
            ...r,
            firstPurchaseShare: r4(r.firstPurchaseShare),
            repeatRate: r4(r.repeatRate),
            avgFollowOnSpend: Math.round(r.avgFollowOnSpend * 100) / 100,
            normalizedFollowOn: r4(normalizedFollowOn),
            score: r4(r.firstPurchaseShare * r.repeatRate * normalizedFollowOn),
        };
    })
        .sort((a, b) => b.score - a.score || b.firstBuyers - a.firstBuyers);
}
export const isSha256Hex = (value) => /^[a-f0-9]{64}$/i.test(value.trim());
//# sourceMappingURL=gateway-score.js.map