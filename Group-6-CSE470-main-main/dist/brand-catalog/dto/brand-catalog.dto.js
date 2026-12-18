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
import { IsIn, IsInt, IsNumber, IsOptional, IsPositive, IsString, Length, Matches, Max, MaxLength, Min, ValidateNested } from 'class-validator';
export class VariantDto {
    label;
    quantity;
    unit;
    sku;
    gtin;
    msrp;
}
__decorate([
    IsString(),
    Length(1, 60),
    __metadata("design:type", String)
], VariantDto.prototype, "label", void 0);
__decorate([
    Type(() => Number),
    IsNumber({ maxDecimalPlaces: 3 }),
    IsPositive(),
    __metadata("design:type", Number)
], VariantDto.prototype, "quantity", void 0);
__decorate([
    IsIn(['g', 'kg', 'ml', 'l', 'pcs']),
    __metadata("design:type", String)
], VariantDto.prototype, "unit", void 0);
__decorate([
    IsOptional(),
    Matches(/^[A-Za-z0-9][A-Za-z0-9\-_.]{1,39}$/, { message: 'SKU must be 2–40 letters, digits, "-", "_" or ".".' }),
    __metadata("design:type", String)
], VariantDto.prototype, "sku", void 0);
__decorate([
    IsOptional(),
    Matches(/^(\d{8}|\d{12}|\d{13}|\d{14})$/, { message: 'GTIN must be 8, 12, 13 or 14 digits.' }),
    __metadata("design:type", String)
], VariantDto.prototype, "gtin", void 0);
__decorate([
    IsOptional(),
    Type(() => Number),
    IsNumber({ maxDecimalPlaces: 2 }),
    IsPositive(),
    Max(10_000_000),
    __metadata("design:type", Number)
], VariantDto.prototype, "msrp", void 0);
export class CreateBrandProductDto {
    name;
    categoryId;
    description;
    variant;
}
__decorate([
    IsString(),
    Length(3, 120),
    __metadata("design:type", String)
], CreateBrandProductDto.prototype, "name", void 0);
__decorate([
    Type(() => Number),
    IsInt(),
    Min(1),
    __metadata("design:type", Number)
], CreateBrandProductDto.prototype, "categoryId", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(500),
    __metadata("design:type", String)
], CreateBrandProductDto.prototype, "description", void 0);
__decorate([
    ValidateNested(),
    Type(() => VariantDto),
    __metadata("design:type", VariantDto)
], CreateBrandProductDto.prototype, "variant", void 0);
export class UpdateVariantDto {
    label;
    sku;
    gtin;
    msrp;
}
__decorate([
    IsOptional(),
    IsString(),
    Length(1, 60),
    __metadata("design:type", String)
], UpdateVariantDto.prototype, "label", void 0);
__decorate([
    IsOptional(),
    Matches(/^$|^[A-Za-z0-9][A-Za-z0-9\-_.]{1,39}$/, { message: 'SKU must be 2–40 letters, digits, "-", "_" or ".".' }),
    __metadata("design:type", String)
], UpdateVariantDto.prototype, "sku", void 0);
__decorate([
    IsOptional(),
    Matches(/^$|^(\d{8}|\d{12}|\d{13}|\d{14})$/, { message: 'GTIN must be 8, 12, 13 or 14 digits.' }),
    __metadata("design:type", String)
], UpdateVariantDto.prototype, "gtin", void 0);
__decorate([
    IsOptional(),
    Type(() => Number),
    IsNumber({ maxDecimalPlaces: 2 }),
    Min(0),
    Max(10_000_000),
    __metadata("design:type", Number)
], UpdateVariantDto.prototype, "msrp", void 0);
export class UploadCsvDto {
    fileName;
    csv;
}
__decorate([
    IsString(),
    Length(1, 120),
    __metadata("design:type", String)
], UploadCsvDto.prototype, "fileName", void 0);
__decorate([
    IsString(),
    MaxLength(5 * 1024 * 1024),
    __metadata("design:type", String)
], UploadCsvDto.prototype, "csv", void 0);
//# sourceMappingURL=brand-catalog.dto.js.map