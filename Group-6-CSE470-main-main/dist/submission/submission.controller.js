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
import { Body, Controller, Get, Param, ParseIntPipe, Post, Res, UploadedFiles, UseGuards, UseInterceptors, } from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { CurrentUser, SessionAuthGuard } from '../auth/guards/auth.guards.js';
import { businessRules } from '../common/rules.config.js';
import { CreateSubmissionDto } from './dto/create-submission.dto.js';
import { SubmissionService } from './submission.service.js';
let SubmissionController = class SubmissionController {
    submissionService;
    constructor(submissionService) {
        this.submissionService = submissionService;
    }
    create(user, dto, files) {
        return this.submissionService.create(user, dto, files ?? []);
    }
    mine(user) {
        return this.submissionService.listMine(user.id);
    }
    formOptions() {
        return this.submissionService.formOptions();
    }
    findOne(id) {
        return this.submissionService.findView(id);
    }
    async evidence(id, evidenceId, res) {
        const file = await this.submissionService.getEvidenceFile(id, evidenceId);
        res.setHeader('Content-Type', file.mimeType);
        res.setHeader('Content-Disposition', `inline; filename="${encodeURIComponent(file.originalName)}"`);
        res.setHeader('X-Content-Type-Options', 'nosniff');
        res.sendFile(file.path);
    }
};
__decorate([
    Post(),
    UseInterceptors(FilesInterceptor('evidence', businessRules.maxEvidenceFiles, {
        limits: { fileSize: businessRules.maxEvidenceBytes, files: businessRules.maxEvidenceFiles },
    })),
    __param(0, CurrentUser()),
    __param(1, Body()),
    __param(2, UploadedFiles()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, CreateSubmissionDto, Object]),
    __metadata("design:returntype", void 0)
], SubmissionController.prototype, "create", null);
__decorate([
    Get(),
    __param(0, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], SubmissionController.prototype, "mine", null);
__decorate([
    Get('form-options'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], SubmissionController.prototype, "formOptions", null);
__decorate([
    Get(':id'),
    __param(0, Param('id', ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", void 0)
], SubmissionController.prototype, "findOne", null);
__decorate([
    Get(':id/evidence/:evidenceId'),
    __param(0, Param('id', ParseIntPipe)),
    __param(1, Param('evidenceId', ParseIntPipe)),
    __param(2, Res()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Number, Object]),
    __metadata("design:returntype", Promise)
], SubmissionController.prototype, "evidence", null);
SubmissionController = __decorate([
    Controller('api/submissions'),
    UseGuards(SessionAuthGuard),
    __metadata("design:paramtypes", [SubmissionService])
], SubmissionController);
export { SubmissionController };
//# sourceMappingURL=submission.controller.js.map