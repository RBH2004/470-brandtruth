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
import { Controller, Get, HttpCode, Param, Post, UseGuards } from '@nestjs/common';
import { CurrentUser, Roles, RolesGuard, SessionAuthGuard } from '../auth/guards/auth.guards.js';
import { UserRole } from '../entities/user.entity.js';
import { ForecastService } from './forecast.service.js';
let ForecastController = class ForecastController {
    forecasts;
    constructor(forecasts) {
        this.forecasts = forecasts;
    }
    forProduct(slug) {
        return this.forecasts.forProduct(slug);
    }
    summary() {
        return this.forecasts.summary();
    }
    refresh(user) {
        return this.forecasts.refreshAll({ id: user.id, role: user.role });
    }
};
__decorate([
    Get('products/:slug/forecast'),
    __param(0, Param('slug')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ForecastController.prototype, "forProduct", null);
__decorate([
    Get('forecasts/summary'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], ForecastController.prototype, "summary", null);
__decorate([
    Post('forecasts/refresh'),
    HttpCode(200),
    UseGuards(SessionAuthGuard, RolesGuard),
    Roles(UserRole.Admin),
    __param(0, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], ForecastController.prototype, "refresh", null);
ForecastController = __decorate([
    Controller('api'),
    __metadata("design:paramtypes", [ForecastService])
], ForecastController);
export { ForecastController };
//# sourceMappingURL=forecast.controller.js.map