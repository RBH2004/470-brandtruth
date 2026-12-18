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
import { Body, Controller, Get, HttpCode, Param, ParseIntPipe, Post, Query, UseGuards } from '@nestjs/common';
import { CurrentUser, Roles, RolesGuard, SessionAuthGuard } from '../auth/guards/auth.guards.js';
import { UserRole } from '../entities/user.entity.js';
import { AppealService } from './appeal.service.js';
import { CASE_KINDS, CreateAppealDto, DecideAppealDto, DecideCaseDto, ResolveFlagDto } from './dto/moderation.dto.js';
import { ModerationService } from './moderation.service.js';
const asKind = (kind) => (CASE_KINDS.includes(kind) ? kind : undefined);
let ModerationController = class ModerationController {
    moderation;
    appeals;
    constructor(moderation, appeals) {
        this.moderation = moderation;
        this.appeals = appeals;
    }
    cases(kind) {
        return this.moderation.queue(asKind(kind));
    }
    summary(user) {
        return this.moderation.summary(user);
    }
    decide(user, kind, id, dto) {
        const valid = asKind(kind);
        if (!valid)
            return this.moderation.decide(user, kind, id, dto);
        return this.moderation.decide(user, valid, id, dto);
    }
    actions() {
        return this.moderation.recentActions();
    }
    openAppeals(user) {
        return this.appeals.openAppeals(user);
    }
    decideAppeal(user, id, dto) {
        return this.appeals.decide(user, id, dto);
    }
    async resolveFlag(user, id, dto) {
        const flag = (await this.moderation.queue()).find((c) => c.caseId === id && ['price_outlier', 'dispute', 'anomaly'].includes(c.kind));
        return this.moderation.decide(user, (flag?.kind ?? 'price_outlier'), id, { decision: dto.decision, reason: dto.note });
    }
};
__decorate([
    Get('cases'),
    __param(0, Query('kind')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ModerationController.prototype, "cases", null);
__decorate([
    Get('summary'),
    __param(0, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], ModerationController.prototype, "summary", null);
__decorate([
    Post('cases/:kind/:id/decide'),
    HttpCode(200),
    __param(0, CurrentUser()),
    __param(1, Param('kind')),
    __param(2, Param('id', ParseIntPipe)),
    __param(3, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Number, DecideCaseDto]),
    __metadata("design:returntype", void 0)
], ModerationController.prototype, "decide", null);
__decorate([
    Get('actions'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], ModerationController.prototype, "actions", null);
__decorate([
    Get('appeals'),
    __param(0, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], ModerationController.prototype, "openAppeals", null);
__decorate([
    Post('appeals/:id/decide'),
    HttpCode(200),
    __param(0, CurrentUser()),
    __param(1, Param('id', ParseIntPipe)),
    __param(2, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number, DecideAppealDto]),
    __metadata("design:returntype", void 0)
], ModerationController.prototype, "decideAppeal", null);
__decorate([
    Post('flags/:id/resolve'),
    HttpCode(200),
    __param(0, CurrentUser()),
    __param(1, Param('id', ParseIntPipe)),
    __param(2, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number, ResolveFlagDto]),
    __metadata("design:returntype", Promise)
], ModerationController.prototype, "resolveFlag", null);
ModerationController = __decorate([
    Controller('api/moderation'),
    UseGuards(SessionAuthGuard, RolesGuard),
    Roles(UserRole.Moderator),
    __metadata("design:paramtypes", [ModerationService,
        AppealService])
], ModerationController);
export { ModerationController };
let MyDecisionsController = class MyDecisionsController {
    appeals;
    constructor(appeals) {
        this.appeals = appeals;
    }
    list(user) {
        return this.appeals.myDecisions(user);
    }
    appeal(user, actionId, dto) {
        return this.appeals.create(user, actionId, dto);
    }
};
__decorate([
    Get(),
    __param(0, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], MyDecisionsController.prototype, "list", null);
__decorate([
    Post(':actionId/appeal'),
    __param(0, CurrentUser()),
    __param(1, Param('actionId', ParseIntPipe)),
    __param(2, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number, CreateAppealDto]),
    __metadata("design:returntype", void 0)
], MyDecisionsController.prototype, "appeal", null);
MyDecisionsController = __decorate([
    Controller('api/my-decisions'),
    UseGuards(SessionAuthGuard),
    __metadata("design:paramtypes", [AppealService])
], MyDecisionsController);
export { MyDecisionsController };
//# sourceMappingURL=moderation.controller.js.map