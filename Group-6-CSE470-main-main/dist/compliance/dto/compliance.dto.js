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
import { IsBoolean, IsIn, IsNumber, IsOptional, IsPositive, IsString, Max, MaxLength } from 'class-validator';
export class UpsertMapRuleDto {
    minAdvertisedPrice;
    msrp;
    active;
}
__decorate([
    IsOptional(),
    Type(() => Number),
    IsNumber({ maxDecimalPlaces: 2 }),
    IsPositive(),
    Max(10_000_000),
    __metadata("design:type", Object)
], UpsertMapRuleDto.prototype, "minAdvertisedPrice", void 0);
__decorate([
    IsOptional(),
    Type(() => Number),
    IsNumber({ maxDecimalPlaces: 2 }),
    IsPositive(),
    Max(10_000_000),
    __metadata("design:type", Object)
], UpsertMapRuleDto.prototype, "msrp", void 0);
__decorate([
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], UpsertMapRuleDto.prototype, "active", void 0);
export class UpdateViolationDto {
    status;
    note;
}
__decorate([
    IsIn(['Acknowledged', 'Resolved']),
    __metadata("design:type", String)
], UpdateViolationDto.prototype, "status", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(300),
    __metadata("design:type", String)
], UpdateViolationDto.prototype, "note", void 0);
export class ViolationQueryDto {
    status;
    channel;
    region;
    kind;
}
__decorate([
    IsOptional(),
    IsIn(['New', 'Acknowledged', 'Resolved', 'open']),
    __metadata("design:type", String)
], ViolationQueryDto.prototype, "status", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], ViolationQueryDto.prototype, "channel", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], ViolationQueryDto.prototype, "region", void 0);
__decorate([
    IsOptional(),
    IsIn(['below_map', 'above_msrp']),
    __metadata("design:type", String)
], ViolationQueryDto.prototype, "kind", void 0);
//# sourceMappingURL=compliance.dto.js.map