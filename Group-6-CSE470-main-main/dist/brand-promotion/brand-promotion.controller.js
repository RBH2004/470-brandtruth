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
import { BrandPromotionService } from './brand-promotion.service.js';
import { BrandPromotionDto, SaveBrandPromotionDto } from './dto/brand-promotion.dto.js';
let BrandPromotionController = class BrandPromotionController {
    promotions;
    constructor(promotions) {
        this.promotions = promotions;
    }
    list(ctx) {
        return this.promotions.list(ctx);
    }
    listings(ctx) {
        return this.promotions.listingOptions(ctx);
    }
    precheck(ctx, dto) {
        return this.promotions.precheck(ctx, dto);
    }
    save(ctx, dto) {
        return this.promotions.save(ctx, dto);
    }
    report(ctx, id) {
        return this.promotions.report(ctx, id);
    }
};
__decorate([
    Get(),
    __param(0, CurrentBrand()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], BrandPromotionController.prototype, "list", null);
__decorate([
    Get('listings'),
    __param(0, CurrentBrand()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], BrandPromotionController.prototype, "listings", null);
__decorate([
    Post('precheck'),
    HttpCode(200),
    __param(0, CurrentBrand()),
    __param(1, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, BrandPromotionDto]),
    __metadata("design:returntype", void 0)
], BrandPromotionController.prototype, "precheck", null);
__decorate([
    Post(),
    BrandAdminOnly(),
    __param(0, CurrentBrand()),
    __param(1, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, SaveBrandPromotionDto]),
    __metadata("design:returntype", void 0)
], BrandPromotionController.prototype, "save", null);
__decorate([
    Get(':id/report'),
    __param(0, CurrentBrand()),
    __param(1, Param('id', ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number]),
    __metadata("design:returntype", void 0)
], BrandPromotionController.prototype, "report", null);
BrandPromotionController = __decorate([
    Controller('api/brand/promotions'),
    UseGuards(BrandGuard),
    __metadata("design:paramtypes", [BrandPromotionService])
], BrandPromotionController);
export { BrandPromotionController };
//# sourceMappingURL=brand-promotion.controller.js.map