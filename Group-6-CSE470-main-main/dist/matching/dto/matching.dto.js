var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Type } from 'class-transformer';
import { ArrayMaxSize, ArrayMinSize, IsArray, IsNumber, IsOptional, IsPositive, IsString, Length, Matches, MaxLength, ValidateNested } from 'class-validator';
export class ListingRowDto {
    title;
    brand;
    gtin;
    category;
    pack;
    store;
    price;
}
__decorate([
    IsString(),
    Length(3, 200),
    __metadata("design:type", String)
], ListingRowDto.prototype, "title", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(80),
    __metadata("design:type", String)
], ListingRowDto.prototype, "brand", void 0);
__decorate([
    IsOptional(),
    Matches(/^(\d{8}|\d{12,14})$/, { message: 'gtin must be 8, 12, 13 or 14 digits' }),
    __metadata("design:type", String)
], ListingRowDto.prototype, "gtin", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(80),
    __metadata("design:type", String)
], ListingRowDto.prototype, "category", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(40),
    __metadata("design:type", String)
], ListingRowDto.prototype, "pack", void 0);
__decorate([
    IsString(),
    Length(1, 100),
    __metadata("design:type", String)
], ListingRowDto.prototype, "store", void 0);
__decorate([
    IsOptional(),
    Type(() => Number),
    IsNumber(),
    IsPositive(),
    __metadata("design:type", Number)
], ListingRowDto.prototype, "price", void 0);
export class PreviewMatchDto {
    title;
    brand;
    gtin;
}
__decorate([
    IsString(),
    Length(3, 200),
    __metadata("design:type", String)
], PreviewMatchDto.prototype, "title", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(80),
    __metadata("design:type", String)
], PreviewMatchDto.prototype, "brand", void 0);
__decorate([
    IsOptional(),
    Matches(/^(\d{8}|\d{12,14})$/, { message: 'gtin must be 8, 12, 13 or 14 digits' }),
    __metadata("design:type", String)
], PreviewMatchDto.prototype, "gtin", void 0);
export class ImportListingsDto {
    rows;
    csv;
}
__decorate([
    IsOptional(),
    IsArray(),
    ArrayMinSize(1),
    ArrayMaxSize(500),
    ValidateNested({ each: true }),
    Type(() => ListingRowDto),
    __metadata("design:type", Array)
], ImportListingsDto.prototype, "rows", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(500_000),
    __metadata("design:type", String)
], ImportListingsDto.prototype, "csv", void 0);
//# sourceMappingURL=matching.dto.js.map