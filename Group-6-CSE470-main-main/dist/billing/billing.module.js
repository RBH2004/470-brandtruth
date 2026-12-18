var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BrandAccessModule } from '../brand-access/brand-access.module.js';
import { Invoice, PaymentAttempt, Plan } from '../entities/brand.entities.js';
import { CompetitorTrack, OrderUpload, PriceFeedUpload } from '../entities/intelligence.entities.js';
import { NotificationModule } from '../notification/notification.module.js';
import { BillingController } from './billing.controller.js';
import { BillingService } from './billing.service.js';
let BillingModule = class BillingModule {
};
BillingModule = __decorate([
    Module({
        imports: [BrandAccessModule, NotificationModule, TypeOrmModule.forFeature([Plan, PaymentAttempt, Invoice, CompetitorTrack, PriceFeedUpload, OrderUpload])],
        controllers: [BillingController],
        providers: [BillingService],
    })
], BillingModule);
export { BillingModule };
//# sourceMappingURL=billing.module.js.map