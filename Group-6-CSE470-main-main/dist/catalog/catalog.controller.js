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
import { Body, Controller, Get, HttpCode, Ip, Param, Post, Query } from '@nestjs/common';
import { CurrentUser } from '../auth/guards/auth.guards.js';
import { CatalogService } from './catalog.service.js';
import { ChannelGapService } from './channel-gap.service.js';
import { NormalizeOfferDto } from './dto/normalize.dto.js';
import { PriceHistoryQueryDto, SearchProductsDto } from './dto/search-products.dto.js';
import { PriceAnalyticsService } from './price-analytics.service.js';
let CatalogController = class CatalogController {
    catalog;
    analytics;
    channelGap;
    constructor(catalog, analytics, channelGap) {
        this.catalog = catalog;
        this.analytics = analytics;
        this.channelGap = channelGap;
    }
    search(query, user, ip) {
        return this.catalog.search(query, { userId: user?.id, ip });
    }
    filters() {
        return this.catalog.getFilters();
    }
    detail(slug, user, ip) {
        return this.analytics.getProductPage(slug, { userId: user?.id, ip });
    }
    history(slug, query) {
        return this.analytics.getHistory(slug, query.days ?? 90, query.variantId);
    }
    channelGapFor(slug) {
        return this.channelGap.forProduct(slug);
    }
    normalize(dto) {
        return this.channelGap.normalize(dto);
    }
};
__decorate([
    Get('products'),
    __param(0, Query()),
    __param(1, CurrentUser()),
    __param(2, Ip()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [SearchProductsDto, Object, String]),
    __metadata("design:returntype", void 0)
], CatalogController.prototype, "search", null);
__decorate([
    Get('catalog/filters'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], CatalogController.prototype, "filters", null);
__decorate([
    Get('products/:slug'),
    __param(0, Param('slug')),
    __param(1, CurrentUser()),
    __param(2, Ip()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, String]),
    __metadata("design:returntype", void 0)
], CatalogController.prototype, "detail", null);
__decorate([
    Get('products/:slug/history'),
    __param(0, Param('slug')),
    __param(1, Query()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, PriceHistoryQueryDto]),
    __metadata("design:returntype", void 0)
], CatalogController.prototype, "history", null);
__decorate([
    Get('products/:slug/channel-gap'),
    __param(0, Param('slug')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], CatalogController.prototype, "channelGapFor", null);
__decorate([
    Post('normalize'),
    HttpCode(200),
    __param(0, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [NormalizeOfferDto]),
    __metadata("design:returntype", void 0)
], CatalogController.prototype, "normalize", null);
CatalogController = __decorate([
    Controller('api'),
    __metadata("design:paramtypes", [CatalogService,
        PriceAnalyticsService,
        ChannelGapService])
], CatalogController);
export { CatalogController };
//# sourceMappingURL=catalog.controller.js.map