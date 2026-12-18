var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
import { Body, Controller, Get, HttpCode, Param, ParseIntPipe, Post, UseGuards } from '@nestjs/common';
import { BrandAdminOnly, CurrentBrand } from '../brand-access/brand-context.js';
import { BrandGuard } from '../brand-access/brand.guard.js';
import { BillingService } from './billing.service.js';
import { UpgradeDto } from './dto/billing.dto.js';
let BillingController = class BillingController {
    billing;
    constructor(billing) {
        this.billing = billing;
    }
    overview(ctx) {
        return this.billing.overview(ctx);
    }
    upgrade(ctx, dto) {
        return this.billing.upgrade(ctx, dto);
    }
    downgrade(ctx) {
        return this.billing.downgrade(ctx);
    }
    invoice(ctx, id) {
        return this.billing.invoice(ctx, id);
    }
};
__decorate([
    Get(),
    __param(0, CurrentBrand()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], BillingController.prototype, "overview", null);
__decorate([
    Post('upgrade'),
    BrandAdminOnly(),
    __param(0, CurrentBrand()),
    __param(1, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, UpgradeDto]),
    __metadata("design:returntype", void 0)
], BillingController.prototype, "upgrade", null);
__decorate([
    Post('downgrade'),
    HttpCode(200),
    BrandAdminOnly(),
    __param(0, CurrentBrand()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], BillingController.prototype, "downgrade", null);
__decorate([
    Get('invoices/:id'),
    __param(0, CurrentBrand()),
    __param(1, Param('id', ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number]),
    __metadata("design:returntype", void 0)
], BillingController.prototype, "invoice", null);
BillingController = __decorate([
    Controller('api/brand/billing'),
    UseGuards(BrandGuard),
    __metadata("design:paramtypes", [BillingService])
], BillingController);
export { BillingController };
//# sourceMappingURL=billing.controller.js.map