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
import { IsIn, IsInt, IsString, Length, Max, Min } from 'class-validator';
export const concernTypes = ['misleading price', 'fake discount', 'product issue'];
export class CreateConcernDto {
    productId;
    type;
    message;
}
__decorate([
    Type(() => Number),
    IsInt(),
    Min(1),
    __metadata("design:type", Number)
], CreateConcernDto.prototype, "productId", void 0);
__decorate([
    IsIn(concernTypes),
    __metadata("design:type", Object)
], CreateConcernDto.prototype, "type", void 0);
__decorate([
    IsString(),
    Length(10, 2000),
    __metadata("design:type", String)
], CreateConcernDto.prototype, "message", void 0);
export class ConcernReplyDto {
    body;
}
__decorate([
    IsString(),
    Length(2, 2000),
    __metadata("design:type", String)
], ConcernReplyDto.prototype, "body", void 0);
export class RateConcernDto {
    rating;
}
__decorate([
    Type(() => Number),
    IsInt(),
    Min(1),
    Max(5),
    __metadata("design:type", Number)
], RateConcernDto.prototype, "rating", void 0);
//# sourceMappingURL=concern.dto.js.map