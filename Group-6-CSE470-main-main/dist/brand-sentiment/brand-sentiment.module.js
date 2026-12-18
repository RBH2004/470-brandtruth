var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BrandAccessModule } from '../brand-access/brand-access.module.js';
import { Concern, Review } from '../entities/engagement.entities.js';
import { MlModule } from '../ml/ml.module.js';
import { BrandSentimentController } from './brand-sentiment.controller.js';
import { BrandSentimentService } from './brand-sentiment.service.js';
let BrandSentimentModule = class BrandSentimentModule {
};
BrandSentimentModule = __decorate([
    Module({
        imports: [BrandAccessModule, MlModule, TypeOrmModule.forFeature([Review, Concern])],
        controllers: [BrandSentimentController],
        providers: [BrandSentimentService],
    })
], BrandSentimentModule);
export { BrandSentimentModule };
//# sourceMappingURL=brand-sentiment.module.js.map