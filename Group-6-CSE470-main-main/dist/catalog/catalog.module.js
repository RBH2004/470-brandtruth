var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AnalyticsModule } from '../analytics/analytics.module.js';
import { PriceNormalizationService } from '../common/price-normalization.service.js';
import { Brand, Category, Channel, Product, Region } from '../entities/catalog.entities.js';
import { PriceObservation } from '../entities/price-observation.entity.js';
import { CatalogController } from './catalog.controller.js';
import { CatalogService } from './catalog.service.js';
import { ChannelGapService } from './channel-gap.service.js';
import { PriceAnalyticsService } from './price-analytics.service.js';
let CatalogModule = class CatalogModule {
};
CatalogModule = __decorate([
    Module({
        imports: [AnalyticsModule, TypeOrmModule.forFeature([Product, PriceObservation, Category, Brand, Channel, Region])],
        controllers: [CatalogController],
        providers: [CatalogService, PriceAnalyticsService, PriceNormalizationService, ChannelGapService],
        exports: [CatalogService, PriceAnalyticsService, ChannelGapService],
    })
], CatalogModule);
export { CatalogModule };
//# sourceMappingURL=catalog.module.js.map