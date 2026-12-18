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
import { IsIn, IsInt, IsOptional, IsString, Length, Max, Min } from 'class-validator';
export class UpsertReviewDto {
    rating;
    valueRating;
    comment;
}
__decorate([
    Type(() => Number),
    IsInt(),
    Min(1),
    Max(5),
    __metadata("design:type", Number)
], UpsertReviewDto.prototype, "rating", void 0);
__decorate([
    IsOptional(),
    Type(() => Number),
    IsInt(),
    Min(1),
    Max(5),
    __metadata("design:type", Number)
], UpsertReviewDto.prototype, "valueRating", void 0);
__decorate([
    IsString(),
    Length(3, 1000),
    __metadata("design:type", String)
], UpsertReviewDto.prototype, "comment", void 0);
export class ReportReviewDto {
    reason;
}
__decorate([
    IsString(),
    Length(3, 300),
    __metadata("design:type", String)
], ReportReviewDto.prototype, "reason", void 0);
export class ResolveReportDto {
    decision;
}
__decorate([
    IsIn(['keep', 'remove']),
    __metadata("design:type", String)
], ResolveReportDto.prototype, "decision", void 0);
//# sourceMappingURL=review.dto.js.map