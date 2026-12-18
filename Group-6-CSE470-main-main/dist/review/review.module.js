var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Product } from '../entities/catalog.entities.js';
import { Review, ReviewReport } from '../entities/engagement.entities.js';
import { User } from '../entities/user.entity.js';
import { ReviewController } from './review.controller.js';
import { ReviewService } from './review.service.js';
import { MlModule } from '../ml/ml.module.js';
let ReviewModule = class ReviewModule {
};
ReviewModule = __decorate([
    Module({
        imports: [MlModule, TypeOrmModule.forFeature([Review, ReviewReport, Product, User])],
        controllers: [ReviewController],
        providers: [ReviewService],
    })
], ReviewModule);
export { ReviewModule };
//# sourceMappingURL=review.module.js.map