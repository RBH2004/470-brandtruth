var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { CurrentBrand } from '../brand-access/brand-context.js';
import { BrandGuard } from '../brand-access/brand.guard.js';
import { BrandSentimentService } from './brand-sentiment.service.js';
let BrandSentimentController = class BrandSentimentController {
    sentiment;
    constructor(sentiment) {
        this.sentiment = sentiment;
    }
    insights(ctx, months, productId) {
        const m = [3, 6, 12].includes(Number(months)) ? Number(months) : 6;
        return this.sentiment.insights(ctx, m, productId ? Number(productId) : undefined);
    }
};
__decorate([
    Get(),
    __param(0, CurrentBrand()),
    __param(1, Query('months')),
    __param(2, Query('productId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", void 0)
], BrandSentimentController.prototype, "insights", null);
BrandSentimentController = __decorate([
    Controller('api/brand/sentiment'),
    UseGuards(BrandGuard),
    __metadata("design:paramtypes", [BrandSentimentService])
], BrandSentimentController);
export { BrandSentimentController };
//# sourceMappingURL=brand-sentiment.controller.js.map