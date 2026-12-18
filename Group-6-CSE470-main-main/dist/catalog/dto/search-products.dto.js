var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsIn, IsNumber, IsOptional, IsString, MaxLength, Min } from 'class-validator';
export class SearchProductsDto {
    q;
    category;
    brand;
    channel;
    region;
    minPrice;
    maxPrice;
    verifiedOnly;
    sort;
}
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(100),
    __metadata("design:type", String)
], SearchProductsDto.prototype, "q", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], SearchProductsDto.prototype, "category", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], SearchProductsDto.prototype, "brand", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], SearchProductsDto.prototype, "channel", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], SearchProductsDto.prototype, "region", void 0);
__decorate([
    IsOptional(),
    Type(() => Number),
    IsNumber(),
    Min(0),
    __metadata("design:type", Number)
], SearchProductsDto.prototype, "minPrice", void 0);
__decorate([
    IsOptional(),
    Type(() => Number),
    IsNumber(),
    Min(0),
    __metadata("design:type", Number)
], SearchProductsDto.prototype, "maxPrice", void 0);
__decorate([
    IsOptional(),
    Transform(({ value }) => value === true || value === 'true' || value === '1'),
    IsBoolean(),
    __metadata("design:type", Boolean)
], SearchProductsDto.prototype, "verifiedOnly", void 0);
__decorate([
    IsOptional(),
    IsIn(['unit', 'price', 'name']),
    __metadata("design:type", String)
], SearchProductsDto.prototype, "sort", void 0);
export class PriceHistoryQueryDto {
    days;
    variantId;
}
__decorate([
    IsOptional(),
    Type(() => Number),
    IsIn([30, 90]),
    __metadata("design:type", Number)
], PriceHistoryQueryDto.prototype, "days", void 0);
__decorate([
    IsOptional(),
    Type(() => Number),
    IsNumber(),
    __metadata("design:type", Number)
], PriceHistoryQueryDto.prototype, "variantId", void 0);
//# sourceMappingURL=search-products.dto.js.map