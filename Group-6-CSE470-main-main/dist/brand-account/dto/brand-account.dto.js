var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { IsEmail, IsIn, IsOptional, IsString, Length, Matches, MaxLength } from 'class-validator';
export class CreateBrandApplicationDto {
    brandName;
    officialDomain;
    contactEmail;
    tradeLicenceNumber;
    note;
}
__decorate([
    IsString(),
    Length(2, 80),
    __metadata("design:type", String)
], CreateBrandApplicationDto.prototype, "brandName", void 0);
__decorate([
    IsString(),
    Length(4, 120),
    __metadata("design:type", String)
], CreateBrandApplicationDto.prototype, "officialDomain", void 0);
__decorate([
    IsEmail(),
    MaxLength(120),
    __metadata("design:type", String)
], CreateBrandApplicationDto.prototype, "contactEmail", void 0);
__decorate([
    IsString(),
    Matches(/^[A-Za-z0-9][A-Za-z0-9\-/]{4,39}$/, { message: 'Trade licence number must be 5–40 letters, digits, "-" or "/".' }),
    __metadata("design:type", String)
], CreateBrandApplicationDto.prototype, "tradeLicenceNumber", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(500),
    __metadata("design:type", String)
], CreateBrandApplicationDto.prototype, "note", void 0);
export class DecideApplicationDto {
    decision;
    reason;
}
__decorate([
    IsIn(['approve', 'reject']),
    __metadata("design:type", String)
], DecideApplicationDto.prototype, "decision", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(300),
    __metadata("design:type", String)
], DecideApplicationDto.prototype, "reason", void 0);
export class InviteMemberDto {
    email;
}
__decorate([
    IsEmail(),
    MaxLength(120),
    __metadata("design:type", String)
], InviteMemberDto.prototype, "email", void 0);
//# sourceMappingURL=brand-account.dto.js.map