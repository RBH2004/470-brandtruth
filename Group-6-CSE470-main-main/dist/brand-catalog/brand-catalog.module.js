var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BrandAccessModule } from '../brand-access/brand-access.module.js';
import { ComplianceModule } from '../compliance/compliance.module.js';
import { Category, Channel, Listing, Product, ProductVariant, Store, Unit } from '../entities/catalog.entities.js';
import { OfficialPrice, PriceFeedUpload } from '../entities/intelligence.entities.js';
import { PriceObservation } from '../entities/price-observation.entity.js';
import { BrandCatalogController } from './brand-catalog.controller.js';
import { BrandCatalogService } from './brand-catalog.service.js';
let BrandCatalogModule = class BrandCatalogModule {
};
BrandCatalogModule = __decorate([
    Module({
        imports: [
            BrandAccessModule,
            ComplianceModule,
            TypeOrmModule.forFeature([Product, ProductVariant, Category, Unit, Channel, Store, Listing, PriceObservation, PriceFeedUpload, OfficialPrice]),
        ],
        controllers: [BrandCatalogController],
        providers: [BrandCatalogService],
    })
], BrandCatalogModule);
export { BrandCatalogModule };
//# sourceMappingURL=brand-catalog.module.js.map