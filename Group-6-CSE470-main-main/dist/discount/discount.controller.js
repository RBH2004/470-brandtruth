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
import { Body, Controller, Get, HttpCode, Param, ParseIntPipe, Post, Query, UseGuards } from '@nestjs/common';
import { CurrentUser, Roles, RolesGuard, SessionAuthGuard } from '../auth/guards/auth.guards.js';
import { UserRole } from '../entities/user.entity.js';
import { DiscountService } from './discount.service.js';
import { CheckDiscountDto } from './dto/check-discount.dto.js';
import { CreatePromotionDto } from './dto/promotion.dto.js';
import { PromotionService } from './promotion.service.js';
let DiscountController = class DiscountController {
    discountService;
    promotionService;
    constructor(discountService, promotionService) {
        this.discountService = discountService;
        this.promotionService = promotionService;
    }
    check(dto) {
        return this.discountService.check(dto);
    }
    promotions(all) {
        return this.promotionService.list(all !== 'true');
    }
    checkPromotion(id) {
        return this.promotionService.check(id);
    }
    createPromotion(user, dto) {
        return this.promotionService.create(user, dto);
    }
};
__decorate([
    Post('discount-check'),
    HttpCode(200),
    __param(0, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CheckDiscountDto]),
    __metadata("design:returntype", void 0)
], DiscountController.prototype, "check", null);
__decorate([
    Get('promotions'),
    __param(0, Query('all')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], DiscountController.prototype, "promotions", null);
__decorate([
    Get('promotions/:id/check'),
    __param(0, Param('id', ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", void 0)
], DiscountController.prototype, "checkPromotion", null);
__decorate([
    Post('promotions'),
    UseGuards(SessionAuthGuard, RolesGuard),
    Roles(UserRole.Moderator, UserRole.BrandAdmin),
    __param(0, CurrentUser()),
    __param(1, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, CreatePromotionDto]),
    __metadata("design:returntype", void 0)
], DiscountController.prototype, "createPromotion", null);
DiscountController = __decorate([
    Controller('api'),
    __metadata("design:paramtypes", [DiscountService,
        PromotionService])
], DiscountController);
export { DiscountController };
//# sourceMappingURL=discount.controller.js.map