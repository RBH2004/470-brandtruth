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
import { Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { CurrentUser, Roles, RolesGuard, SessionAuthGuard } from '../auth/guards/auth.guards.js';
import { UserRole } from '../entities/user.entity.js';
import { CreateAlertDto, UpdateAlertDto } from './dto/watchlist.dto.js';
import { WatchlistAlertService } from './watchlist-alert.service.js';
let WatchlistController = class WatchlistController {
    watchlist;
    constructor(watchlist) {
        this.watchlist = watchlist;
    }
    list(user) {
        return this.watchlist.list(user.id);
    }
    create(user, dto) {
        return this.watchlist.create(user.id, dto);
    }
    update(user, id, dto) {
        return this.watchlist.update(user.id, id, dto);
    }
    remove(user, id) {
        return this.watchlist.remove(user.id, id);
    }
    runCheck() {
        return this.watchlist.checkAll();
    }
};
__decorate([
    Get(),
    __param(0, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], WatchlistController.prototype, "list", null);
__decorate([
    Post(),
    __param(0, CurrentUser()),
    __param(1, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, CreateAlertDto]),
    __metadata("design:returntype", void 0)
], WatchlistController.prototype, "create", null);
__decorate([
    Patch(':id'),
    __param(0, CurrentUser()),
    __param(1, Param('id', ParseIntPipe)),
    __param(2, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number, UpdateAlertDto]),
    __metadata("design:returntype", void 0)
], WatchlistController.prototype, "update", null);
__decorate([
    Delete(':id'),
    __param(0, CurrentUser()),
    __param(1, Param('id', ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number]),
    __metadata("design:returntype", void 0)
], WatchlistController.prototype, "remove", null);
__decorate([
    Post('run-check'),
    HttpCode(200),
    UseGuards(RolesGuard),
    Roles(UserRole.Moderator),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], WatchlistController.prototype, "runCheck", null);
WatchlistController = __decorate([
    Controller('api/watchlist'),
    UseGuards(SessionAuthGuard),
    __metadata("design:paramtypes", [WatchlistAlertService])
], WatchlistController);
export { WatchlistController };
//# sourceMappingURL=watchlist.controller.js.map