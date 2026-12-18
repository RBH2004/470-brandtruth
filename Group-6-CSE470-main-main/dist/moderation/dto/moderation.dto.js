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
import { IsIn, IsInt, IsOptional, IsString, Length, Min } from 'class-validator';
export const CASE_KINDS = ['price_outlier', 'dispute', 'anomaly', 'burst', 'collusion', 'match', 'review_report', 'concern'];
export const DECISIONS = ['approve', 'reject', 'confirm', 'dismiss', 'link', 'new_product', 'keep', 'remove', 'resolve'];
export class DecideCaseDto {
    decision;
    reason;
    variantId;
}
__decorate([
    IsIn(DECISIONS),
    __metadata("design:type", Object)
], DecideCaseDto.prototype, "decision", void 0);
__decorate([
    IsString(),
    Length(5, 1000, { message: 'Give a reason of at least 5 characters for this decision.' }),
    __metadata("design:type", String)
], DecideCaseDto.prototype, "reason", void 0);
__decorate([
    IsOptional(),
    Type(() => Number),
    IsInt(),
    Min(1),
    __metadata("design:type", Number)
], DecideCaseDto.prototype, "variantId", void 0);
export class CreateAppealDto {
    reason;
}
__decorate([
    IsString(),
    Length(10, 1000, { message: 'Explain your appeal in at least 10 characters.' }),
    __metadata("design:type", String)
], CreateAppealDto.prototype, "reason", void 0);
export class DecideAppealDto {
    outcome;
    reason;
}
__decorate([
    IsIn(['uphold', 'overturn']),
    __metadata("design:type", String)
], DecideAppealDto.prototype, "outcome", void 0);
__decorate([
    IsString(),
    Length(5, 1000, { message: 'Give a reason of at least 5 characters for this decision.' }),
    __metadata("design:type", String)
], DecideAppealDto.prototype, "reason", void 0);
export class ResolveFlagDto {
    decision;
    note;
}
__decorate([
    IsIn(['approve', 'reject']),
    __metadata("design:type", String)
], ResolveFlagDto.prototype, "decision", void 0);
__decorate([
    IsString(),
    Length(5, 1000, { message: 'Give a reason of at least 5 characters for this decision.' }),
    __metadata("design:type", String)
], ResolveFlagDto.prototype, "note", void 0);
//# sourceMappingURL=moderation.dto.js.map