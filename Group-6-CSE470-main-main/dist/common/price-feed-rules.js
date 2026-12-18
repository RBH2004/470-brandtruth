export const REQUIRED_FEED_COLUMNS = ['sku', 'channel', 'price'];
export function validateFeedRow(values, lookups) {
    const sku = (values.sku ?? '').trim().toUpperCase();
    if (!sku)
        return { ok: false, reason: 'Missing SKU' };
    const variantId = lookups.skus.get(sku);
    if (variantId === undefined)
        return { ok: false, reason: `Unknown SKU "${sku}" (not in your catalog)` };
    const channel = (values.channel ?? '').trim().toLowerCase();
    if (!channel)
        return { ok: false, reason: 'Missing channel' };
    if (!lookups.channels.has(channel))
        return { ok: false, reason: `Unknown channel "${values.channel}"` };
    const rawPrice = (values.price ?? '').replace(/[,৳\s]/g, '');
    if (rawPrice === '')
        return { ok: false, reason: 'Missing price' };
    const price = Number(rawPrice);
    if (!Number.isFinite(price))
        return { ok: false, reason: `Price "${values.price}" is not a number` };
    if (price < 0)
        return { ok: false, reason: 'Negative price' };
    if (price === 0)
        return { ok: false, reason: 'Price must be greater than 0' };
    const storeName = (values.store ?? '').trim().toLowerCase();
    let storeId;
    if (!storeName) {
        if (channel !== 'brand website' || lookups.brandStoreId === null)
            return { ok: false, reason: 'Missing store (only brand-website rows may leave it empty)' };
        storeId = lookups.brandStoreId;
    }
    else {
        const store = lookups.stores.get(storeName);
        if (!store)
            return { ok: false, reason: `Unknown store "${values.store}"` };
        if (store.channel !== channel)
            return { ok: false, reason: `Store "${values.store}" is a ${store.channel}, not a ${channel}` };
        storeId = store.id;
    }
    return { ok: true, variantId, storeId, price: Math.round(price * 100) / 100, sku };
}
//# sourceMappingURL=price-feed-rules.js.map