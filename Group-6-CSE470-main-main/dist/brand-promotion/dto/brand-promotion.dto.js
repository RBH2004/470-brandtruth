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
import { IsBoolean, IsDateString, IsInt, IsNumber, IsOptional, IsPositive, IsString, Length, Max, Min } from 'class-validator';
export class BrandPromotionDto {
    listingId;
    claimedOriginalPrice;
    promoPrice;
    startsAt;
    endsAt;
}
__decorate([
    Type(() => Number),
    IsInt(),
    Min(1),
    __metadata("design:type", Number)
], BrandPromotionDto.prototype, "listingId", void 0);
__decorate([
    Type(() => Number),
    IsNumber({ maxDecimalPlaces: 2 }),
    IsPositive(),
    Max(10_000_000),
    __metadata("design:type", Number)
], BrandPromotionDto.prototype, "claimedOriginalPrice", void 0);
__decorate([
    Type(() => Number),
    IsNumber({ maxDecimalPlaces: 2 }),
    IsPositive(),
    Max(10_000_000),
    __metadata("design:type", Number)
], BrandPromotionDto.prototype, "promoPrice", void 0);
__decorate([
    IsOptional(),
    IsDateString(),
    __metadata("design:type", String)
], BrandPromotionDto.prototype, "startsAt", void 0);
__decorate([
    IsDateString(),
    __metadata("design:type", String)
], BrandPromotionDto.prototype, "endsAt", void 0);
export class SaveBrandPromotionDto extends BrandPromotionDto {
    title;
    acknowledgeWarning;
}
__decorate([
    IsString(),
    Length(3, 120),
    __metadata("design:type", String)
], SaveBrandPromotionDto.prototype, "title", void 0);
__decorate([
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], SaveBrandPromotionDto.prototype, "acknowledgeWarning", void 0);
//# sourceMappingURL=brand-promotion.dto.js.map