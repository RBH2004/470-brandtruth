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
import { IsIn, IsInt, IsOptional, Min } from 'class-validator';
export class TrackCompetitorDto {
    ownProductId;
    competitorProductId;
    source;
}
__decorate([
    Type(() => Number),
    IsInt(),
    Min(1),
    __metadata("design:type", Number)
], TrackCompetitorDto.prototype, "ownProductId", void 0);
__decorate([
    Type(() => Number),
    IsInt(),
    Min(1),
    __metadata("design:type", Number)
], TrackCompetitorDto.prototype, "competitorProductId", void 0);
__decorate([
    IsOptional(),
    IsIn(['manual', 'auto']),
    __metadata("design:type", String)
], TrackCompetitorDto.prototype, "source", void 0);
export class BenchmarkQueryDto {
    days;
}
__decorate([
    IsOptional(),
    Type(() => Number),
    IsIn([30, 90, 180]),
    __metadata("design:type", Number)
], BenchmarkQueryDto.prototype, "days", void 0);
//# sourceMappingURL=benchmark.dto.js.map