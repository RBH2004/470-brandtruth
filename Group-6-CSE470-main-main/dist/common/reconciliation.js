import { median } from './community-rules.js';
export function channelGaps(points) {
    const online = points.filter((p) => p.channelKind === 'online').map((p) => p.price);
    const onlineMedian = median(online);
    const regions = [...new Set(points.filter((p) => p.channelKind === 'in_store').map((p) => p.region))].sort();
    return {
        onlineMedian,
        onlinePoints: online.length,
        regions: regions.map((region) => {
            const shop = points.filter((p) => p.channelKind === 'in_store' && p.region === region).map((p) => p.price);
            const inStoreMedian = median(shop);
            const gap = inStoreMedian !== null && onlineMedian !== null ? Math.round((inStoreMedian - onlineMedian) * 100) / 100 : null;
            const gapPct = gap !== null && onlineMedian ? Math.round((gap / onlineMedian) * 1000) / 10 : null;
            return {
                region,
                inStoreMedian,
                inStorePoints: shop.length,
                onlineMedian,
                onlinePoints: online.length,
                gap,
                gapPct,
                cheaper: gap === null ? null : Math.abs(gapPct ?? 0) < 0.5 ? 'same' : gap > 0 ? 'online' : 'in_store',
            };
        }),
    };
}
//# sourceMappingURL=reconciliation.js.map