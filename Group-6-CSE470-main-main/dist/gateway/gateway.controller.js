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
import { Body, Controller, Delete, Get, Header, Param, ParseIntPipe, Post, Query, UseGuards } from '@nestjs/common';
import { BrandAdminOnly, CurrentBrand } from '../brand-access/brand-context.js';
import { BrandGuard } from '../brand-access/brand.guard.js';
import { UploadCsvDto } from '../brand-catalog/dto/brand-catalog.dto.js';
import { GatewayService } from './gateway.service.js';
let GatewayController = class GatewayController {
    gateway;
    constructor(gateway) {
        this.gateway = gateway;
    }
    scores(ctx, uploadId) {
        return this.gateway.scores(ctx, uploadId ? Number(uploadId) : undefined);
    }
    uploads(ctx) {
        return this.gateway.uploadsList(ctx);
    }
    upload(ctx, dto) {
        return this.gateway.upload(ctx, dto);
    }
    remove(ctx, id) {
        return this.gateway.deleteUpload(ctx, id);
    }
    sample(ctx) {
        return this.gateway.sampleCsv(ctx);
    }
};
__decorate([
    Get(),
    __param(0, CurrentBrand()),
    __param(1, Query('uploadId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], GatewayController.prototype, "scores", null);
__decorate([
    Get('uploads'),
    __param(0, CurrentBrand()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], GatewayController.prototype, "uploads", null);
__decorate([
    Post('uploads'),
    BrandAdminOnly(),
    __param(0, CurrentBrand()),
    __param(1, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, UploadCsvDto]),
    __metadata("design:returntype", void 0)
], GatewayController.prototype, "upload", null);
__decorate([
    Delete('uploads/:id'),
    BrandAdminOnly(),
    __param(0, CurrentBrand()),
    __param(1, Param('id', ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number]),
    __metadata("design:returntype", void 0)
], GatewayController.prototype, "remove", null);
__decorate([
    Get('sample.csv'),
    Header('Content-Type', 'text/csv; charset=utf-8'),
    Header('Content-Disposition', 'attachment; filename="order-history-sample.csv"'),
    __param(0, CurrentBrand()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], GatewayController.prototype, "sample", null);
GatewayController = __decorate([
    Controller('api/brand/gateway'),
    UseGuards(BrandGuard),
    __metadata("design:paramtypes", [GatewayService])
], GatewayController);
export { GatewayController };
//# sourceMappingURL=gateway.controller.js.map