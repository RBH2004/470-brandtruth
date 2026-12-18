var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BrandAccessModule } from '../brand-access/brand-access.module.js';
import { CatalogModule } from '../catalog/catalog.module.js';
import { DiscountCheckService } from '../common/discount-check.service.js';
import { Listing } from '../entities/catalog.entities.js';
import { Concern, Review } from '../entities/engagement.entities.js';
import { DemandEvent } from '../entities/intelligence.entities.js';
import { PriceObservation } from '../entities/price-observation.entity.js';
import { Promotion } from '../entities/promotion.entity.js';
import { BrandPromotionController } from './brand-promotion.controller.js';
import { BrandPromotionService } from './brand-promotion.service.js';
let BrandPromotionModule = class BrandPromotionModule {
};
BrandPromotionModule = __decorate([
    Module({
        imports: [BrandAccessModule, CatalogModule, TypeOrmModule.forFeature([Promotion, Listing, PriceObservation, DemandEvent, Review, Concern])],
        controllers: [BrandPromotionController],
        providers: [BrandPromotionService, DiscountCheckService],
    })
], BrandPromotionModule);
export { BrandPromotionModule };
//# sourceMappingURL=brand-promotion.module.js.map