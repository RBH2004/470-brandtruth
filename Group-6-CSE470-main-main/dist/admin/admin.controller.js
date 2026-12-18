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
import { BadRequestException, Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { CurrentUser, Roles, RolesGuard, SessionAuthGuard } from '../auth/guards/auth.guards.js';
import { UserRole } from '../entities/user.entity.js';
import { AdminHealthService } from './admin-health.service.js';
import { AdminUsersService } from './admin-users.service.js';
import { ChangeRoleDto, MASTER_TYPES, MasterDataDto, SetActiveDto, UserQueryDto } from './dto/admin.dto.js';
import { MasterDataService } from './master-data.service.js';
function masterType(value) {
    if (!MASTER_TYPES.includes(value))
        throw new BadRequestException(`Unknown master data type "${value}". Use ${MASTER_TYPES.join(', ')}.`);
    return value;
}
let AdminController = class AdminController {
    health;
    masterData;
    users;
    constructor(health, masterData, users) {
        this.health = health;
        this.masterData = masterData;
        this.users = users;
    }
    healthMetrics() {
        return this.health.health();
    }
    list(type) {
        return this.masterData.list(masterType(type));
    }
    create(type, dto, user) {
        return this.masterData.create(masterType(type), dto, user);
    }
    update(type, id, dto, user) {
        return this.masterData.update(masterType(type), id, dto, user);
    }
    setActive(type, id, dto, user) {
        return this.masterData.setActive(masterType(type), id, dto.active, dto.reason, user);
    }
    remove(type, id, user) {
        return this.masterData.remove(masterType(type), id, user);
    }
    listUsers(query) {
        return this.users.list(query.q, query.role);
    }
    changeRole(id, dto, user) {
        return this.users.changeRole(user, id, dto.role, dto.reason);
    }
};
__decorate([
    Get('health'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "healthMetrics", null);
__decorate([
    Get('master/:type'),
    __param(0, Param('type')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "list", null);
__decorate([
    Post('master/:type'),
    __param(0, Param('type')),
    __param(1, Body()),
    __param(2, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, MasterDataDto, Object]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "create", null);
__decorate([
    Patch('master/:type/:id'),
    __param(0, Param('type')),
    __param(1, Param('id', ParseIntPipe)),
    __param(2, Body()),
    __param(3, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number, MasterDataDto, Object]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "update", null);
__decorate([
    Post('master/:type/:id/active'),
    HttpCode(200),
    __param(0, Param('type')),
    __param(1, Param('id', ParseIntPipe)),
    __param(2, Body()),
    __param(3, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number, SetActiveDto, Object]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "setActive", null);
__decorate([
    Delete('master/:type/:id'),
    __param(0, Param('type')),
    __param(1, Param('id', ParseIntPipe)),
    __param(2, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number, Object]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "remove", null);
__decorate([
    Get('users'),
    __param(0, Query()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [UserQueryDto]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "listUsers", null);
__decorate([
    Post('users/:id/role'),
    HttpCode(200),
    __param(0, Param('id', ParseIntPipe)),
    __param(1, Body()),
    __param(2, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, ChangeRoleDto, Object]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "changeRole", null);
AdminController = __decorate([
    Controller('api/admin'),
    UseGuards(SessionAuthGuard, RolesGuard),
    Roles(UserRole.Admin),
    __metadata("design:paramtypes", [AdminHealthService,
        MasterDataService,
        AdminUsersService])
], AdminController);
export { AdminController };
let MasterDataOptionsController = class MasterDataOptionsController {
    masterData;
    constructor(masterData) {
        this.masterData = masterData;
    }
    options() {
        return this.masterData.options();
    }
};
__decorate([
    Get('options'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], MasterDataOptionsController.prototype, "options", null);
MasterDataOptionsController = __decorate([
    Controller('api/master-data'),
    __metadata("design:paramtypes", [MasterDataService])
], MasterDataOptionsController);
export { MasterDataOptionsController };
//# sourceMappingURL=admin.controller.js.map