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
import { IsBoolean, IsIn, IsInt, IsNumber, IsOptional, IsString, Length, Matches, Max, Min } from 'class-validator';
export const MASTER_TYPES = ['categories', 'units', 'regions', 'channels', 'stores'];
export class MasterDataDto {
    name;
    code;
    dimension;
    toBase;
    kind;
    channelId;
    regionId;
    deliveryFee;
}
__decorate([
    IsOptional(),
    IsString(),
    Length(2, 100),
    __metadata("design:type", String)
], MasterDataDto.prototype, "name", void 0);
__decorate([
    IsOptional(),
    IsString(),
    Matches(/^[a-z]{1,10}$/, { message: 'Unit code must be 1–10 lowercase letters, e.g. kg.' }),
    __metadata("design:type", String)
], MasterDataDto.prototype, "code", void 0);
__decorate([
    IsOptional(),
    IsIn(['mass', 'volume', 'count']),
    __metadata("design:type", String)
], MasterDataDto.prototype, "dimension", void 0);
__decorate([
    IsOptional(),
    Type(() => Number),
    IsNumber(),
    Min(0.001),
    Max(1_000_000),
    __metadata("design:type", Number)
], MasterDataDto.prototype, "toBase", void 0);
__decorate([
    IsOptional(),
    IsIn(['online', 'in_store']),
    __metadata("design:type", String)
], MasterDataDto.prototype, "kind", void 0);
__decorate([
    IsOptional(),
    Type(() => Number),
    IsInt(),
    __metadata("design:type", Number)
], MasterDataDto.prototype, "channelId", void 0);
__decorate([
    IsOptional(),
    Type(() => Number),
    IsInt(),
    __metadata("design:type", Number)
], MasterDataDto.prototype, "regionId", void 0);
__decorate([
    IsOptional(),
    Type(() => Number),
    IsNumber(),
    Min(0),
    Max(10_000),
    __metadata("design:type", Number)
], MasterDataDto.prototype, "deliveryFee", void 0);
export class SetActiveDto {
    active;
    reason;
}
__decorate([
    IsBoolean(),
    __metadata("design:type", Boolean)
], SetActiveDto.prototype, "active", void 0);
__decorate([
    IsString(),
    Length(5, 300),
    __metadata("design:type", String)
], SetActiveDto.prototype, "reason", void 0);
export class ChangeRoleDto {
    role;
    reason;
}
__decorate([
    IsIn(['customer', 'moderator']),
    __metadata("design:type", String)
], ChangeRoleDto.prototype, "role", void 0);
__decorate([
    IsString(),
    Length(5, 300),
    __metadata("design:type", String)
], ChangeRoleDto.prototype, "reason", void 0);
export class UserQueryDto {
    q;
    role;
}
__decorate([
    IsOptional(),
    IsString(),
    Length(0, 80),
    __metadata("design:type", String)
], UserQueryDto.prototype, "q", void 0);
__decorate([
    IsOptional(),
    IsIn(['customer', 'moderator', 'brand_admin', 'brand_analyst', 'admin']),
    __metadata("design:type", String)
], UserQueryDto.prototype, "role", void 0);
//# sourceMappingURL=admin.dto.js.map