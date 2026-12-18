var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
import { Body, Controller, Get, HttpCode, Post, Query, UseGuards } from '@nestjs/common';
import { CurrentUser, Roles, RolesGuard, SessionAuthGuard } from '../auth/guards/auth.guards.js';
import { MatchStatus } from '../entities/governance.entities.js';
import { UserRole } from '../entities/user.entity.js';
import { ImportListingsDto, PreviewMatchDto } from './dto/matching.dto.js';
import { MatchingService } from './matching.service.js';
let MatchingController = class MatchingController {
    matching;
    constructor(matching) {
        this.matching = matching;
    }
    preview(dto) {
        return this.matching.preview(dto);
    }
    import(user, dto) {
        return this.matching.importListings(user, dto);
    }
    candidates(status) {
        const valid = Object.values(MatchStatus).includes(status) ? status : undefined;
        return this.matching.list(valid);
    }
    evaluation() {
        return this.matching.evaluation();
    }
};
__decorate([
    Post('preview'),
    HttpCode(200),
    __param(0, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [PreviewMatchDto]),
    __metadata("design:returntype", void 0)
], MatchingController.prototype, "preview", null);
__decorate([
    Post('import'),
    HttpCode(200),
    __param(0, CurrentUser()),
    __param(1, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, ImportListingsDto]),
    __metadata("design:returntype", void 0)
], MatchingController.prototype, "import", null);
__decorate([
    Get('candidates'),
    __param(0, Query('status')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], MatchingController.prototype, "candidates", null);
__decorate([
    Get('evaluation'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], MatchingController.prototype, "evaluation", null);
MatchingController = __decorate([
    Controller('api/matching'),
    UseGuards(SessionAuthGuard, RolesGuard),
    Roles(UserRole.Moderator),
    __metadata("design:paramtypes", [MatchingService])
], MatchingController);
export { MatchingController };
//# sourceMappingURL=matching.controller.js.map