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
import { Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Patch, Post, Put, Query, UseGuards } from '@nestjs/common';
import { BrandAdminOnly, CurrentBrand } from '../brand-access/brand-context.js';
import { BrandGuard } from '../brand-access/brand.guard.js';
import { ComplianceService } from './compliance.service.js';
import { UpdateViolationDto, UpsertMapRuleDto, ViolationQueryDto } from './dto/compliance.dto.js';
let ComplianceController = class ComplianceController {
    compliance;
    constructor(compliance) {
        this.compliance = compliance;
    }
    rules(ctx) {
        return this.compliance.listRules(ctx);
    }
    upsert(ctx, variantId, dto) {
        return this.compliance.upsertRule(ctx, variantId, dto);
    }
    remove(ctx, variantId) {
        return this.compliance.deleteRule(ctx, variantId);
    }
    violations(ctx, query) {
        return this.compliance.list(ctx, query);
    }
    update(ctx, id, dto) {
        return this.compliance.update(ctx, id, dto);
    }
    scan(ctx) {
        return this.compliance.scan(ctx.brandId);
    }
};
__decorate([
    Get('rules'),
    __param(0, CurrentBrand()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], ComplianceController.prototype, "rules", null);
__decorate([
    Put('rules/:variantId'),
    BrandAdminOnly(),
    __param(0, CurrentBrand()),
    __param(1, Param('variantId', ParseIntPipe)),
    __param(2, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number, UpsertMapRuleDto]),
    __metadata("design:returntype", void 0)
], ComplianceController.prototype, "upsert", null);
__decorate([
    Delete('rules/:variantId'),
    BrandAdminOnly(),
    __param(0, CurrentBrand()),
    __param(1, Param('variantId', ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number]),
    __metadata("design:returntype", void 0)
], ComplianceController.prototype, "remove", null);
__decorate([
    Get('violations'),
    __param(0, CurrentBrand()),
    __param(1, Query()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, ViolationQueryDto]),
    __metadata("design:returntype", void 0)
], ComplianceController.prototype, "violations", null);
__decorate([
    Patch('violations/:id'),
    __param(0, CurrentBrand()),
    __param(1, Param('id', ParseIntPipe)),
    __param(2, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number, UpdateViolationDto]),
    __metadata("design:returntype", void 0)
], ComplianceController.prototype, "update", null);
__decorate([
    Post('scan'),
    HttpCode(200),
    __param(0, CurrentBrand()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], ComplianceController.prototype, "scan", null);
ComplianceController = __decorate([
    Controller('api/brand/compliance'),
    UseGuards(BrandGuard),
    __metadata("design:paramtypes", [ComplianceService])
], ComplianceController);
export { ComplianceController };
//# sourceMappingURL=compliance.controller.js.map