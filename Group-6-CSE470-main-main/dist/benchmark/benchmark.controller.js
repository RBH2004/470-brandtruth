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
import { Body, Controller, Delete, Get, Param, ParseIntPipe, Post, Query, UseGuards } from '@nestjs/common';
import { BrandAdminOnly, CurrentBrand } from '../brand-access/brand-context.js';
import { BrandGuard } from '../brand-access/brand.guard.js';
import { BenchmarkService } from './benchmark.service.js';
import { BenchmarkQueryDto, TrackCompetitorDto } from './dto/benchmark.dto.js';
let BenchmarkController = class BenchmarkController {
    benchmark;
    constructor(benchmark) {
        this.benchmark = benchmark;
    }
    overview(ctx) {
        return this.benchmark.overview(ctx);
    }
    suggestions(ctx, id) {
        return this.benchmark.suggestions(ctx, id);
    }
    detail(ctx, id, query) {
        return this.benchmark.benchmark(ctx, id, query.days ?? 90);
    }
    track(ctx, dto) {
        return this.benchmark.track(ctx, dto);
    }
    untrack(ctx, trackId) {
        return this.benchmark.untrack(ctx, trackId);
    }
};
__decorate([
    Get(),
    __param(0, CurrentBrand()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], BenchmarkController.prototype, "overview", null);
__decorate([
    Get('products/:id/suggestions'),
    __param(0, CurrentBrand()),
    __param(1, Param('id', ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number]),
    __metadata("design:returntype", void 0)
], BenchmarkController.prototype, "suggestions", null);
__decorate([
    Get('products/:id'),
    __param(0, CurrentBrand()),
    __param(1, Param('id', ParseIntPipe)),
    __param(2, Query()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number, BenchmarkQueryDto]),
    __metadata("design:returntype", void 0)
], BenchmarkController.prototype, "detail", null);
__decorate([
    Post('competitors'),
    BrandAdminOnly(),
    __param(0, CurrentBrand()),
    __param(1, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, TrackCompetitorDto]),
    __metadata("design:returntype", void 0)
], BenchmarkController.prototype, "track", null);
__decorate([
    Delete('competitors/:trackId'),
    BrandAdminOnly(),
    __param(0, CurrentBrand()),
    __param(1, Param('trackId', ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number]),
    __metadata("design:returntype", void 0)
], BenchmarkController.prototype, "untrack", null);
BenchmarkController = __decorate([
    Controller('api/brand/benchmark'),
    UseGuards(BrandGuard),
    __metadata("design:paramtypes", [BenchmarkService])
], BenchmarkController);
export { BenchmarkController };
//# sourceMappingURL=benchmark.controller.js.map