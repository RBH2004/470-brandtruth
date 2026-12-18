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
import { Controller, Get, Header, Query, UseGuards } from '@nestjs/common';
import { CurrentBrand } from '../brand-access/brand-context.js';
import { BrandGuard } from '../brand-access/brand.guard.js';
import { TrendQueryDto } from './dto/market-trends.dto.js';
import { MarketTrendService } from './market-trends.service.js';
let MarketTrendController = class MarketTrendController {
    trends;
    constructor(trends) {
        this.trends = trends;
    }
    dashboard(ctx, query) {
        return this.trends.dashboard(ctx, query);
    }
    export(ctx, query) {
        return this.trends.exportCsv(ctx, query);
    }
};
__decorate([
    Get(),
    __param(0, CurrentBrand()),
    __param(1, Query()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, TrendQueryDto]),
    __metadata("design:returntype", void 0)
], MarketTrendController.prototype, "dashboard", null);
__decorate([
    Get('export.csv'),
    Header('Content-Type', 'text/csv; charset=utf-8'),
    Header('Content-Disposition', 'attachment; filename="market-trends.csv"'),
    __param(0, CurrentBrand()),
    __param(1, Query()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, TrendQueryDto]),
    __metadata("design:returntype", void 0)
], MarketTrendController.prototype, "export", null);
MarketTrendController = __decorate([
    Controller('api/brand/trends'),
    UseGuards(BrandGuard),
    __metadata("design:paramtypes", [MarketTrendService])
], MarketTrendController);
export { MarketTrendController };
//# sourceMappingURL=market-trends.controller.js.map