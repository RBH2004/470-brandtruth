var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CatalogModule } from '../catalog/catalog.module.js';
import { DiscountCheckService } from '../common/discount-check.service.js';
import { Listing } from '../entities/catalog.entities.js';
import { Promotion } from '../entities/promotion.entity.js';
import { User } from '../entities/user.entity.js';
import { DiscountController } from './discount.controller.js';
import { DiscountService } from './discount.service.js';
import { PromotionService } from './promotion.service.js';
let DiscountModule = class DiscountModule {
};
DiscountModule = __decorate([
    Module({
        imports: [CatalogModule, TypeOrmModule.forFeature([Promotion, Listing, User])],
        controllers: [DiscountController],
        providers: [DiscountService, PromotionService, DiscountCheckService],
        exports: [DiscountService],
    })
], DiscountModule);
export { DiscountModule };
//# sourceMappingURL=discount.module.js.map