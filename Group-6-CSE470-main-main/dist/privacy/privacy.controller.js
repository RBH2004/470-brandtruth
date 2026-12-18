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
import { Body, Controller, Get, HttpCode, Post, Req, Res, UseGuards } from '@nestjs/common';
import { CurrentUser, SessionAuthGuard } from '../auth/guards/auth.guards.js';
import { DeleteAccountDto } from './dto/privacy.dto.js';
import { PrivacyService } from './privacy.service.js';
let PrivacyController = class PrivacyController {
    privacy;
    constructor(privacy) {
        this.privacy = privacy;
    }
    rules() {
        return this.privacy.rules();
    }
    async export(user, res) {
        const data = await this.privacy.export(user.id);
        res.setHeader('Content-Disposition', `attachment; filename="brandtruth-data-${user.id}.json"`);
        return data;
    }
    requests(user) {
        return this.privacy.requests(user.id);
    }
    async delete(user, dto, req) {
        const result = await this.privacy.deleteAccount(user.id, dto.password);
        await new Promise((resolve) => req.session.destroy(() => resolve()));
        return result;
    }
};
__decorate([
    Get('rules'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], PrivacyController.prototype, "rules", null);
__decorate([
    Get('export'),
    UseGuards(SessionAuthGuard),
    __param(0, CurrentUser()),
    __param(1, Res({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], PrivacyController.prototype, "export", null);
__decorate([
    Get('requests'),
    UseGuards(SessionAuthGuard),
    __param(0, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], PrivacyController.prototype, "requests", null);
__decorate([
    Post('delete'),
    HttpCode(200),
    UseGuards(SessionAuthGuard),
    __param(0, CurrentUser()),
    __param(1, Body()),
    __param(2, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, DeleteAccountDto, Object]),
    __metadata("design:returntype", Promise)
], PrivacyController.prototype, "delete", null);
PrivacyController = __decorate([
    Controller('api/privacy'),
    __metadata("design:paramtypes", [PrivacyService])
], PrivacyController);
export { PrivacyController };
//# sourceMappingURL=privacy.controller.js.map