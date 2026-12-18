var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BrandAccessModule } from '../brand-access/brand-access.module.js';
import { Listing, ProductVariant } from '../entities/catalog.entities.js';
import { MapRule, MapViolation } from '../entities/intelligence.entities.js';
import { NotificationModule } from '../notification/notification.module.js';
import { ComplianceController } from './compliance.controller.js';
import { ComplianceService } from './compliance.service.js';
let ComplianceModule = class ComplianceModule {
};
ComplianceModule = __decorate([
    Module({
        imports: [BrandAccessModule, NotificationModule, TypeOrmModule.forFeature([MapRule, MapViolation, ProductVariant, Listing])],
        controllers: [ComplianceController],
        providers: [ComplianceService],
        exports: [ComplianceService],
    })
], ComplianceModule);
export { ComplianceModule };
//# sourceMappingURL=compliance.module.js.map