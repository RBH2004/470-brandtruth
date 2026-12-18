var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Injectable } from '@nestjs/common';
const MAX_EXACT_STORES = 16;
const round2 = (n) => Math.round(n * 100) / 100;
let BasketOptimizerService = class BasketOptimizerService {
    optimize(items) {
        const verifiedItems = items.map((item) => ({ ...item, offers: item.offers.filter((offer) => offer.verified) }));
        const missing = verifiedItems.filter((item) => item.offers.length === 0).map((item) => item.name);
        const priced = verifiedItems.filter((item) => item.offers.length > 0);
        const fees = this.storeFees(priced);
        const cheapestPerItem = priced.map((item) => {
            const best = [...item.offers].sort((a, b) => a.price - b.price)[0];
            return { itemId: item.id, itemName: item.name, store: best.store, unitPrice: best.price, quantity: item.quantity, lineTotal: round2(best.price * item.quantity) };
        });
        const singleStorePlan = this.findSingleStorePlan(priced, fees);
        const splitAcrossStoresPlan = this.findSplitPlan(priced, fees);
        const best = singleStorePlan && splitAcrossStoresPlan
            ? splitAcrossStoresPlan.total < singleStorePlan.total
                ? 'split'
                : 'single'
            : splitAcrossStoresPlan
                ? 'split'
                : singleStorePlan
                    ? 'single'
                    : null;
        return {
            missing,
            cheapestPerItem,
            singleStorePlan,
            splitAcrossStoresPlan,
            recommended: best,
            savings: singleStorePlan && splitAcrossStoresPlan ? round2(Math.max(0, singleStorePlan.total - splitAcrossStoresPlan.total)) : 0,
        };
    }
    storeFees(items) {
        const fees = new Map();
        for (const offer of items.flatMap((item) => item.offers)) {
            fees.set(offer.store, Math.max(fees.get(offer.store) ?? 0, offer.deliveryFee));
        }
        return fees;
    }
    planFor(items, stores, fees) {
        const lines = [];
        for (const item of items) {
            const best = item.offers.filter((offer) => stores.has(offer.store)).sort((a, b) => a.price - b.price)[0];
            if (!best)
                return null;
            lines.push({ itemId: item.id, itemName: item.name, store: best.store, unitPrice: best.price, quantity: item.quantity, lineTotal: round2(best.price * item.quantity) });
        }
        const used = [...new Set(lines.map((line) => line.store))].sort();
        const itemsTotal = round2(lines.reduce((sum, line) => sum + line.lineTotal, 0));
        const deliveryTotal = round2(used.reduce((sum, store) => sum + (fees.get(store) ?? 0), 0));
        return { stores: used, lines, itemsTotal, deliveryTotal, total: round2(itemsTotal + deliveryTotal) };
    }
    findSingleStorePlan(items, fees) {
        if (items.length === 0)
            return null;
        let best = null;
        for (const store of fees.keys()) {
            const plan = this.planFor(items, new Set([store]), fees);
            if (plan && (!best || plan.total < best.total))
                best = plan;
        }
        return best;
    }
    findSplitPlan(items, fees) {
        if (items.length === 0)
            return null;
        const stores = [...fees.keys()];
        if (stores.length > MAX_EXACT_STORES)
            return this.planFor(items, new Set(stores), fees);
        let best = null;
        for (let mask = 1; mask < 1 << stores.length; mask += 1) {
            const subset = new Set(stores.filter((_, index) => mask & (1 << index)));
            const plan = this.planFor(items, subset, fees);
            if (plan && plan.stores.length === subset.size && (!best || plan.total < best.total))
                best = plan;
        }
        return best;
    }
};
BasketOptimizerService = __decorate([
    Injectable()
], BasketOptimizerService);
export { BasketOptimizerService };
//# sourceMappingURL=basket.service.js.map