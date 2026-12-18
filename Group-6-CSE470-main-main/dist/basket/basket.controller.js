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
import { Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Post, Put, UseGuards } from '@nestjs/common';
import { CurrentUser, SessionAuthGuard } from '../auth/guards/auth.guards.js';
import { BasketService } from './basket.service.js';
import { OptimizeBasketDto, SaveBasketDto } from './dto/basket.dto.js';
let BasketController = class BasketController {
    baskets;
    constructor(baskets) {
        this.baskets = baskets;
    }
    demo() {
        return this.baskets.demo();
    }
    optimize(dto) {
        return this.baskets.optimize(dto.items);
    }
    list(user) {
        return this.baskets.list(user.id);
    }
    create(user, dto) {
        return this.baskets.create(user.id, dto);
    }
    get(user, id) {
        return this.baskets.get(user.id, id);
    }
    update(user, id, dto) {
        return this.baskets.update(user.id, id, dto);
    }
    remove(user, id) {
        return this.baskets.remove(user.id, id);
    }
};
__decorate([
    Get('basket'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], BasketController.prototype, "demo", null);
__decorate([
    Post('basket/optimize'),
    HttpCode(200),
    __param(0, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [OptimizeBasketDto]),
    __metadata("design:returntype", void 0)
], BasketController.prototype, "optimize", null);
__decorate([
    Get('baskets'),
    UseGuards(SessionAuthGuard),
    __param(0, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], BasketController.prototype, "list", null);
__decorate([
    Post('baskets'),
    UseGuards(SessionAuthGuard),
    __param(0, CurrentUser()),
    __param(1, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, SaveBasketDto]),
    __metadata("design:returntype", void 0)
], BasketController.prototype, "create", null);
__decorate([
    Get('baskets/:id'),
    UseGuards(SessionAuthGuard),
    __param(0, CurrentUser()),
    __param(1, Param('id', ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number]),
    __metadata("design:returntype", void 0)
], BasketController.prototype, "get", null);
__decorate([
    Put('baskets/:id'),
    UseGuards(SessionAuthGuard),
    __param(0, CurrentUser()),
    __param(1, Param('id', ParseIntPipe)),
    __param(2, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number, SaveBasketDto]),
    __metadata("design:returntype", void 0)
], BasketController.prototype, "update", null);
__decorate([
    Delete('baskets/:id'),
    UseGuards(SessionAuthGuard),
    __param(0, CurrentUser()),
    __param(1, Param('id', ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number]),
    __metadata("design:returntype", void 0)
], BasketController.prototype, "remove", null);
BasketController = __decorate([
    Controller('api'),
    __metadata("design:paramtypes", [BasketService])
], BasketController);
export { BasketController };
//# sourceMappingURL=basket.controller.js.map