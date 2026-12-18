var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BrandAccessModule } from '../brand-access/brand-access.module.js';
import { PriceNormalizationService } from '../common/price-normalization.service.js';
import { Product } from '../entities/catalog.entities.js';
import { CompetitorTrack } from '../entities/intelligence.entities.js';
import { PriceObservation } from '../entities/price-observation.entity.js';
import { BenchmarkController } from './benchmark.controller.js';
import { BenchmarkService } from './benchmark.service.js';
let BenchmarkModule = class BenchmarkModule {
};
BenchmarkModule = __decorate([
    Module({
        imports: [BrandAccessModule, TypeOrmModule.forFeature([CompetitorTrack, Product, PriceObservation])],
        controllers: [BenchmarkController],
        providers: [BenchmarkService, PriceNormalizationService],
    })
], BenchmarkModule);
export { BenchmarkModule };
//# sourceMappingURL=benchmark.module.js.map