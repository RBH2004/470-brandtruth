var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BrandAccessModule } from '../brand-access/brand-access.module.js';
import { BrandApplication, BrandInvite } from '../entities/brand.entities.js';
import { NotificationModule } from '../notification/notification.module.js';
import { EvidenceStorageService } from '../submission/evidence-storage.service.js';
import { BrandApplicationController, BrandApprovalController, BrandWorkspaceController } from './brand-account.controller.js';
import { BrandApplicationService } from './brand-application.service.js';
import { BrandTeamService } from './brand-team.service.js';
let BrandAccountModule = class BrandAccountModule {
};
BrandAccountModule = __decorate([
    Module({
        imports: [BrandAccessModule, NotificationModule, TypeOrmModule.forFeature([BrandApplication, BrandInvite])],
        controllers: [BrandApplicationController, BrandApprovalController, BrandWorkspaceController],
        providers: [BrandApplicationService, BrandTeamService, EvidenceStorageService],
    })
], BrandAccountModule);
export { BrandAccountModule };
//# sourceMappingURL=brand-account.module.js.map