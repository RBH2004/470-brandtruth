var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Module } from '@nestjs/common';
import { AdminHealthService } from './admin-health.service.js';
import { AdminUsersService } from './admin-users.service.js';
import { AdminController, MasterDataOptionsController } from './admin.controller.js';
import { MasterDataService } from './master-data.service.js';
let AdminModule = class AdminModule {
};
AdminModule = __decorate([
    Module({
        controllers: [AdminController, MasterDataOptionsController],
        providers: [AdminHealthService, MasterDataService, AdminUsersService],
        exports: [MasterDataService, AdminHealthService],
    })
], AdminModule);
export { AdminModule };
//# sourceMappingURL=admin.module.js.map