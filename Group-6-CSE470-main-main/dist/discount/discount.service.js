var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { BadRequestException, Injectable } from '@nestjs/common';
import { CatalogService } from '../catalog/catalog.service.js';
import { DiscountCheckService } from '../common/discount-check.service.js';
import { businessRules } from '../common/rules.config.js';
let DiscountService = class DiscountService {
    catalog;
    rule;
    constructor(catalog, rule) {
        this.catalog = catalog;
        this.rule = rule;
    }
    async check(dto) {
        if (dto.currentPrice > dto.claimedOriginalPrice) {
            throw new BadRequestException('The sale price is higher than the "was" price, so there is no discount to check.');
        }
        const variant = await this.catalog.resolveVariant(dto.productId, dto.variantId);
        const history = await this.verifiedHistory(dto.productId, variant.id);
        return { variant, ...this.rule.evaluate(dto.claimedOriginalPrice, dto.currentPrice, history) };
    }
    verifiedHistory(productId, variantId) {
        return this.catalog.getPriceHistory(productId, businessRules.inflationWindowDays, true, variantId);
    }
};
DiscountService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [CatalogService,
        DiscountCheckService])
], DiscountService);
export { DiscountService };
//# sourceMappingURL=discount.service.js.map