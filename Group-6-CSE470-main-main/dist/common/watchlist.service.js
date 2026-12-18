var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Injectable } from '@nestjs/common';
let WatchlistService = class WatchlistService {
    threshold(alert) {
        if (alert.targetPrice !== null && alert.targetPrice !== undefined)
            return alert.targetPrice;
        if (alert.percentageDrop !== null && alert.percentageDrop !== undefined && alert.baselinePrice) {
            return Math.round(alert.baselinePrice * (1 - alert.percentageDrop / 100) * 100) / 100;
        }
        return null;
    }
    decide(alert, verifiedPrice) {
        if (!alert.active || verifiedPrice === null)
            return 'none';
        const threshold = this.threshold(alert);
        if (threshold === null)
            return 'none';
        if (verifiedPrice <= threshold && !alert.triggered)
            return 'fire';
        if (verifiedPrice > threshold && alert.triggered)
            return 'rearm';
        return 'none';
    }
    checkPrice(alert, verifiedPrice) {
        const decision = this.decide(alert, verifiedPrice);
        if (decision === 'fire')
            return { ...alert, triggered: true, lastTriggeredAt: new Date() };
        if (decision === 'rearm')
            return { ...alert, triggered: false };
        return alert;
    }
};
WatchlistService = __decorate([
    Injectable()
], WatchlistService);
export { WatchlistService };
//# sourceMappingURL=watchlist.service.js.map