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
import { Body, Controller, Get, Post } from '@nestjs/common';
import { ApiService } from './api.service.js';
let ApiController = class ApiController {
    apiService;
    constructor(apiService) {
        this.apiService = apiService;
    }
    health() {
        return {
            status: 'ok',
            service: 'BrandTruth NestJS REST API',
            database: (process.env.DB_TYPE ?? 'sqlite').toLowerCase(),
            timestamp: new Date().toISOString(),
        };
    }
    pythonStatus() {
        return this.apiService.checkPythonHealth();
    }
    predictDiscount(body) {
        return this.apiService.predictFakeDiscountWithPython(Number(body.claimedOriginalPrice), Number(body.currentPrice), body.history, body.productId ? Number(body.productId) : undefined);
    }
};
__decorate([
    Get('health'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], ApiController.prototype, "health", null);
__decorate([
    Get('python/status'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], ApiController.prototype, "pythonStatus", null);
__decorate([
    Post('python/predict-discount'),
    __param(0, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], ApiController.prototype, "predictDiscount", null);
ApiController = __decorate([
    Controller('api'),
    __metadata("design:paramtypes", [ApiService])
], ApiController);
export { ApiController };
//# sourceMappingURL=api.controller.js.map