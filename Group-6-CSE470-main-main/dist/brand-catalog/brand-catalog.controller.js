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
import { Body, Controller, Get, Header, Param, ParseIntPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { BrandAdminOnly, CurrentBrand } from '../brand-access/brand-context.js';
import { BrandGuard } from '../brand-access/brand.guard.js';
import { BrandCatalogService } from './brand-catalog.service.js';
import { CreateBrandProductDto, UpdateVariantDto, UploadCsvDto, VariantDto } from './dto/brand-catalog.dto.js';
let BrandCatalogController = class BrandCatalogController {
    catalog;
    constructor(catalog) {
        this.catalog = catalog;
    }
    list(ctx) {
        return this.catalog.catalog(ctx);
    }
    createProduct(ctx, dto) {
        return this.catalog.createProduct(ctx, dto);
    }
    addVariant(ctx, id, dto) {
        return this.catalog.addVariant(ctx, id, dto);
    }
    updateVariant(ctx, id, dto) {
        return this.catalog.updateVariant(ctx, id, dto);
    }
    upload(ctx, dto) {
        return this.catalog.uploadFeed(ctx, dto);
    }
    uploads(ctx) {
        return this.catalog.uploadHistory(ctx);
    }
    report(ctx, id) {
        return this.catalog.uploadReport(ctx, id);
    }
    template(ctx) {
        return this.catalog.template(ctx);
    }
    officialPrices(ctx) {
        return this.catalog.officialPriceList(ctx);
    }
};
__decorate([
    Get(),
    __param(0, CurrentBrand()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], BrandCatalogController.prototype, "list", null);
__decorate([
    Post('products'),
    BrandAdminOnly(),
    __param(0, CurrentBrand()),
    __param(1, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, CreateBrandProductDto]),
    __metadata("design:returntype", void 0)
], BrandCatalogController.prototype, "createProduct", null);
__decorate([
    Post('products/:id/variants'),
    BrandAdminOnly(),
    __param(0, CurrentBrand()),
    __param(1, Param('id', ParseIntPipe)),
    __param(2, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number, VariantDto]),
    __metadata("design:returntype", void 0)
], BrandCatalogController.prototype, "addVariant", null);
__decorate([
    Patch('variants/:id'),
    BrandAdminOnly(),
    __param(0, CurrentBrand()),
    __param(1, Param('id', ParseIntPipe)),
    __param(2, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number, UpdateVariantDto]),
    __metadata("design:returntype", void 0)
], BrandCatalogController.prototype, "updateVariant", null);
__decorate([
    Post('feed'),
    BrandAdminOnly(),
    __param(0, CurrentBrand()),
    __param(1, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, UploadCsvDto]),
    __metadata("design:returntype", void 0)
], BrandCatalogController.prototype, "upload", null);
__decorate([
    Get('feed/uploads'),
    __param(0, CurrentBrand()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], BrandCatalogController.prototype, "uploads", null);
__decorate([
    Get('feed/uploads/:id'),
    __param(0, CurrentBrand()),
    __param(1, Param('id', ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number]),
    __metadata("design:returntype", void 0)
], BrandCatalogController.prototype, "report", null);
__decorate([
    Get('feed/template.csv'),
    Header('Content-Type', 'text/csv; charset=utf-8'),
    Header('Content-Disposition', 'attachment; filename="price-feed-template.csv"'),
    __param(0, CurrentBrand()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], BrandCatalogController.prototype, "template", null);
__decorate([
    Get('official-prices'),
    __param(0, CurrentBrand()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], BrandCatalogController.prototype, "officialPrices", null);
BrandCatalogController = __decorate([
    Controller('api/brand/catalog'),
    UseGuards(BrandGuard),
    __metadata("design:paramtypes", [BrandCatalogService])
], BrandCatalogController);
export { BrandCatalogController };
//# sourceMappingURL=brand-catalog.controller.js.map