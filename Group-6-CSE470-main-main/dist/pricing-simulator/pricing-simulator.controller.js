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
import { Body, Controller, Get, HttpCode, Post, UseGuards } from '@nestjs/common';
import { CurrentBrand } from '../brand-access/brand-context.js';
import { BrandGuard } from '../brand-access/brand.guard.js';
import { SimulateDto } from './dto/simulator.dto.js';
import { PricingSimulatorService } from './pricing-simulator.service.js';
let PricingSimulatorController = class PricingSimulatorController {
    simulator;
    constructor(simulator) {
        this.simulator = simulator;
    }
    products(ctx) {
        return this.simulator.productOptions(ctx);
    }
    simulate(ctx, dto) {
        return this.simulator.simulate(ctx, dto);
    }
};
__decorate([
    Get('products'),
    __param(0, CurrentBrand()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], PricingSimulatorController.prototype, "products", null);
__decorate([
    Post(),
    HttpCode(200),
    __param(0, CurrentBrand()),
    __param(1, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, SimulateDto]),
    __metadata("design:returntype", void 0)
], PricingSimulatorController.prototype, "simulate", null);
PricingSimulatorController = __decorate([
    Controller('api/brand/simulator'),
    UseGuards(BrandGuard),
    __metadata("design:paramtypes", [PricingSimulatorService])
], PricingSimulatorController);
export { PricingSimulatorController };
//# sourceMappingURL=pricing-simulator.controller.js.map