var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Injectable } from '@nestjs/common';
import { DiscountService } from '../discount/discount.service.js';
let ApiService = class ApiService {
    discountService;
    constructor(discountService) {
        this.discountService = discountService;
    }
    async checkPythonHealth() {
        try {
            const res = await fetch('http://127.0.0.1:5001/health', { signal: AbortSignal.timeout(2000) });
            return await res.json();
        }
        catch {
            return { status: 'offline', message: 'Python service is not currently running on port 5001.' };
        }
    }
    async predictFakeDiscountWithPython(claimedOriginalPrice, currentPrice, history, productId) {
        try {
            const payload = {
                claimed_original_price: claimedOriginalPrice,
                current_price: currentPrice,
                history: history ?? (productId ? await this.discountService.verifiedHistory(productId) : []),
            };
            const res = await fetch('http://127.0.0.1:5001/api/predict-fake-discount', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
                signal: AbortSignal.timeout(3000),
            });
            return await res.json();
        }
        catch {
            return {
                verdict: claimedOriginalPrice > currentPrice * 1.15 ? 'INFLATED_FAKE' : 'GENUINE',
                fallback: true,
                message: 'Python ML service offline, rendered via NestJS baseline rules.',
            };
        }
    }
};
ApiService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [DiscountService])
], ApiService);
export { ApiService };
//# sourceMappingURL=api.service.js.map