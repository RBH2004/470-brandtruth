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
import { Body, Controller, Delete, Get, Param, ParseIntPipe, Post, UseGuards } from '@nestjs/common';
import { CurrentUser, Roles, RolesGuard, SessionAuthGuard } from '../auth/guards/auth.guards.js';
import { UserRole } from '../entities/user.entity.js';
import { ReportReviewDto, UpsertReviewDto } from './dto/review.dto.js';
import { ReviewService } from './review.service.js';
let ReviewController = class ReviewController {
    reviews;
    constructor(reviews) {
        this.reviews = reviews;
    }
    list(productId, user) {
        return this.reviews.forProduct(productId, user?.id);
    }
    upsert(user, productId, dto) {
        return this.reviews.upsert(user, productId, dto);
    }
    remove(user, productId) {
        return this.reviews.remove(user, productId);
    }
    async insights(user) {
        return this.reviews.brandInsightsForUser(user.id);
    }
    report(user, id, dto) {
        return this.reviews.report(user, id, dto);
    }
};
__decorate([
    Get('products/:productId/reviews'),
    __param(0, Param('productId', ParseIntPipe)),
    __param(1, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object]),
    __metadata("design:returntype", void 0)
], ReviewController.prototype, "list", null);
__decorate([
    Post('products/:productId/reviews'),
    UseGuards(SessionAuthGuard),
    __param(0, CurrentUser()),
    __param(1, Param('productId', ParseIntPipe)),
    __param(2, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number, UpsertReviewDto]),
    __metadata("design:returntype", void 0)
], ReviewController.prototype, "upsert", null);
__decorate([
    Delete('products/:productId/reviews'),
    UseGuards(SessionAuthGuard),
    __param(0, CurrentUser()),
    __param(1, Param('productId', ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number]),
    __metadata("design:returntype", void 0)
], ReviewController.prototype, "remove", null);
__decorate([
    Get('reviews/insights'),
    UseGuards(SessionAuthGuard, RolesGuard),
    Roles(UserRole.BrandAdmin, UserRole.BrandAnalyst),
    __param(0, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ReviewController.prototype, "insights", null);
__decorate([
    Post('reviews/:id/report'),
    UseGuards(SessionAuthGuard),
    __param(0, CurrentUser()),
    __param(1, Param('id', ParseIntPipe)),
    __param(2, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number, ReportReviewDto]),
    __metadata("design:returntype", void 0)
], ReviewController.prototype, "report", null);
ReviewController = __decorate([
    Controller('api'),
    __metadata("design:paramtypes", [ReviewService])
], ReviewController);
export { ReviewController };
//# sourceMappingURL=review.controller.js.map