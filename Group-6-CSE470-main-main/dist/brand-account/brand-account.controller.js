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
import { Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Post, Query, Res, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { CurrentUser, Roles, RolesGuard, SessionAuthGuard } from '../auth/guards/auth.guards.js';
import { BrandAdminOnly, CurrentBrand } from '../brand-access/brand-context.js';
import { BrandGuard } from '../brand-access/brand.guard.js';
import { businessRules } from '../common/rules.config.js';
import { ApplicationStatus } from '../entities/brand.entities.js';
import { UserRole } from '../entities/user.entity.js';
import { BrandApplicationService } from './brand-application.service.js';
import { BrandTeamService } from './brand-team.service.js';
import { CreateBrandApplicationDto, DecideApplicationDto, InviteMemberDto } from './dto/brand-account.dto.js';
let BrandApplicationController = class BrandApplicationController {
    applications;
    team;
    constructor(applications, team) {
        this.applications = applications;
        this.team = team;
    }
    apply(user, dto, licence) {
        return this.applications.apply(user, dto, licence);
    }
    mine(user) {
        return this.applications.mine(user.id);
    }
    invites(user) {
        return this.team.myInvites(user);
    }
    accept(user, token) {
        return this.team.accept(user, token);
    }
};
__decorate([
    Post(),
    UseInterceptors(FileInterceptor('licence', { limits: { fileSize: businessRules.maxEvidenceBytes, files: 1 } })),
    __param(0, CurrentUser()),
    __param(1, Body()),
    __param(2, UploadedFile()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, CreateBrandApplicationDto, Object]),
    __metadata("design:returntype", void 0)
], BrandApplicationController.prototype, "apply", null);
__decorate([
    Get('mine'),
    __param(0, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], BrandApplicationController.prototype, "mine", null);
__decorate([
    Get('invites'),
    __param(0, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], BrandApplicationController.prototype, "invites", null);
__decorate([
    Post('invites/:token/accept'),
    HttpCode(200),
    __param(0, CurrentUser()),
    __param(1, Param('token')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], BrandApplicationController.prototype, "accept", null);
BrandApplicationController = __decorate([
    Controller('api/brand-applications'),
    UseGuards(SessionAuthGuard),
    __metadata("design:paramtypes", [BrandApplicationService,
        BrandTeamService])
], BrandApplicationController);
export { BrandApplicationController };
let BrandApprovalController = class BrandApprovalController {
    applications;
    constructor(applications) {
        this.applications = applications;
    }
    list(status) {
        return this.applications.listForAdmin(Object.values(ApplicationStatus).includes(status) ? status : undefined);
    }
    decide(admin, id, dto) {
        return this.applications.decide(admin, id, dto);
    }
    async licence(id, res) {
        const file = await this.applications.licenceFile(id);
        res.type(file.mimeType).sendFile(file.path);
    }
};
__decorate([
    Get(),
    __param(0, Query('status')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], BrandApprovalController.prototype, "list", null);
__decorate([
    Post(':id/decide'),
    HttpCode(200),
    __param(0, CurrentUser()),
    __param(1, Param('id', ParseIntPipe)),
    __param(2, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number, DecideApplicationDto]),
    __metadata("design:returntype", void 0)
], BrandApprovalController.prototype, "decide", null);
__decorate([
    Get(':id/licence'),
    __param(0, Param('id', ParseIntPipe)),
    __param(1, Res()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object]),
    __metadata("design:returntype", Promise)
], BrandApprovalController.prototype, "licence", null);
BrandApprovalController = __decorate([
    Controller('api/admin/brand-applications'),
    UseGuards(SessionAuthGuard, RolesGuard),
    Roles(UserRole.Admin),
    __metadata("design:paramtypes", [BrandApplicationService])
], BrandApprovalController);
export { BrandApprovalController };
let BrandWorkspaceController = class BrandWorkspaceController {
    team;
    constructor(team) {
        this.team = team;
    }
    workspace(ctx) {
        return this.team.workspace(ctx);
    }
    invite(ctx, dto) {
        return this.team.invite(ctx, dto.email);
    }
    revoke(ctx, id) {
        return this.team.revoke(ctx, id);
    }
    remove(ctx, userId) {
        return this.team.removeMember(ctx, userId);
    }
};
__decorate([
    Get(),
    __param(0, CurrentBrand()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], BrandWorkspaceController.prototype, "workspace", null);
__decorate([
    Post('invites'),
    BrandAdminOnly(),
    __param(0, CurrentBrand()),
    __param(1, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, InviteMemberDto]),
    __metadata("design:returntype", void 0)
], BrandWorkspaceController.prototype, "invite", null);
__decorate([
    Delete('invites/:id'),
    BrandAdminOnly(),
    __param(0, CurrentBrand()),
    __param(1, Param('id', ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number]),
    __metadata("design:returntype", void 0)
], BrandWorkspaceController.prototype, "revoke", null);
__decorate([
    Delete('members/:userId'),
    BrandAdminOnly(),
    __param(0, CurrentBrand()),
    __param(1, Param('userId', ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number]),
    __metadata("design:returntype", void 0)
], BrandWorkspaceController.prototype, "remove", null);
BrandWorkspaceController = __decorate([
    Controller('api/brand/workspace'),
    UseGuards(BrandGuard),
    __metadata("design:paramtypes", [BrandTeamService])
], BrandWorkspaceController);
export { BrandWorkspaceController };
//# sourceMappingURL=brand-account.controller.js.map