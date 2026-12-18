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
import { ConcernStatus } from '../entities/engagement.entities.js';
import { UserRole } from '../entities/user.entity.js';
import { ConcernService } from './concern.service.js';
import { ConcernReplyDto, CreateConcernDto, RateConcernDto } from './dto/concern.dto.js';
let ConcernController = class ConcernController {
    concerns;
    constructor(concerns) {
        this.concerns = concerns;
    }
    list(user, status) {
        return this.concerns.list(user, Object.values(ConcernStatus).includes(status) ? status : undefined);
    }
    create(user, dto) {
        return this.concerns.create(user, dto);
    }
    runEscalation() {
        return this.concerns.escalateOverdue();
    }
    thread(user, id) {
        return this.concerns.thread(user, id);
    }
    reply(user, id, dto) {
        return this.concerns.reply(user, id, dto);
    }
    resolve(user, id) {
        return this.concerns.resolve(user, id);
    }
    rate(user, id, dto) {
        return this.concerns.rate(user, id, dto);
    }
};
__decorate([
    Get(),
    __param(0, CurrentUser()),
    __param(1, Query('status')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], ConcernController.prototype, "list", null);
__decorate([
    Post(),
    UseGuards(RolesGuard),
    Roles(UserRole.Customer),
    __param(0, CurrentUser()),
    __param(1, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, CreateConcernDto]),
    __metadata("design:returntype", void 0)
], ConcernController.prototype, "create", null);
__decorate([
    Post('run-escalation'),
    HttpCode(200),
    UseGuards(RolesGuard),
    Roles(UserRole.Moderator),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], ConcernController.prototype, "runEscalation", null);
__decorate([
    Get(':id'),
    __param(0, CurrentUser()),
    __param(1, Param('id', ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number]),
    __metadata("design:returntype", void 0)
], ConcernController.prototype, "thread", null);
__decorate([
    Post(':id/messages'),
    __param(0, CurrentUser()),
    __param(1, Param('id', ParseIntPipe)),
    __param(2, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number, ConcernReplyDto]),
    __metadata("design:returntype", void 0)
], ConcernController.prototype, "reply", null);
__decorate([
    Post(':id/resolve'),
    HttpCode(200),
    __param(0, CurrentUser()),
    __param(1, Param('id', ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number]),
    __metadata("design:returntype", void 0)
], ConcernController.prototype, "resolve", null);
__decorate([
    Post(':id/rating'),
    HttpCode(200),
    __param(0, CurrentUser()),
    __param(1, Param('id', ParseIntPipe)),
    __param(2, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number, RateConcernDto]),
    __metadata("design:returntype", void 0)
], ConcernController.prototype, "rate", null);
ConcernController = __decorate([
    Controller('api/concerns'),
    UseGuards(SessionAuthGuard),
    __metadata("design:paramtypes", [ConcernService])
], ConcernController);
export { ConcernController };
//# sourceMappingURL=concern.controller.js.map