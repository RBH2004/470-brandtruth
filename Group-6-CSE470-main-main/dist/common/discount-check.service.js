var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Injectable } from '@nestjs/common';
import { businessRules } from './rules.config.js';
const DAY_MS = 24 * 60 * 60 * 1000;
let DiscountCheckService = class DiscountCheckService {
    evaluate(claimedOriginalPrice, currentPrice, history, now = new Date()) {
        const windowDays = businessRules.inflationWindowDays;
        const since = now.getTime() - windowDays * DAY_MS;
        const window = history.filter((item) => item.verified === true && new Date(item.date).getTime() >= since && new Date(item.date).getTime() <= now.getTime());
        const claimedDiscountPercent = claimedOriginalPrice > 0 ? Math.round(((claimedOriginalPrice - currentPrice) / claimedOriginalPrice) * 1000) / 10 : 0;
        const base = { verifiedObservations: window.length, windowDays, claimedDiscountPercent };
        if (window.length < businessRules.minObservationsForStats) {
            return {
                ...base,
                verdict: 'Insufficient data',
                highestVerifiedPrice: null,
                highestVerifiedDate: null,
                highestVerifiedChannel: null,
                highestVerifiedStore: null,
                message: `Only ${window.length} verified price(s) in the last ${windowDays} days; at least ${businessRules.minObservationsForStats} are needed to judge this discount.`,
            };
        }
        const highest = window.reduce((max, item) => (item.price > max.price ? item : max), window[0]);
        const evidence = {
            highestVerifiedPrice: highest.price,
            highestVerifiedDate: highest.date.slice(0, 10),
            highestVerifiedChannel: highest.channel,
            highestVerifiedStore: highest.store ?? null,
        };
        if (claimedOriginalPrice > highest.price) {
            return {
                ...base,
                ...evidence,
                verdict: 'Inflated',
                message: `Claimed original price ৳${claimedOriginalPrice.toLocaleString('en-BD')} is above the highest verified price of the last ${windowDays} days (৳${highest.price.toLocaleString('en-BD')} on ${evidence.highestVerifiedDate}${highest.store ? ` at ${highest.store}` : ''}).`,
            };
        }
        return {
            ...base,
            ...evidence,
            verdict: 'Genuine',
            message: `The product really sold for up to ৳${highest.price.toLocaleString('en-BD')} in the last ${windowDays} days, so a "was" price of ৳${claimedOriginalPrice.toLocaleString('en-BD')} is believable (${claimedDiscountPercent}% off).`,
        };
    }
};
DiscountCheckService = __decorate([
    Injectable()
], DiscountCheckService);
export { DiscountCheckService };
//# sourceMappingURL=discount-check.service.js.map