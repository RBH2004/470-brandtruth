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
import { Controller, Get, UseGuards } from '@nestjs/common';
import { CurrentUser, SessionAuthGuard } from '../auth/guards/auth.guards.js';
import { ReputationService } from './reputation.service.js';
let ReputationController = class ReputationController {
    reputation;
    constructor(reputation) {
        this.reputation = reputation;
    }
    me(user) {
        return this.reputation.profile(user.id);
    }
    leaderboard() {
        return this.reputation.leaderboard();
    }
    sources() {
        return this.reputation.sourceScores();
    }
    rules() {
        return this.reputation.rules();
    }
};
__decorate([
    Get('me'),
    UseGuards(SessionAuthGuard),
    __param(0, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], ReputationController.prototype, "me", null);
__decorate([
    Get('leaderboard'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], ReputationController.prototype, "leaderboard", null);
__decorate([
    Get('sources'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], ReputationController.prototype, "sources", null);
__decorate([
    Get('rules'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], ReputationController.prototype, "rules", null);
ReputationController = __decorate([
    Controller('api/reputation'),
    __metadata("design:paramtypes", [ReputationService])
], ReputationController);
export { ReputationController };
//# sourceMappingURL=reputation.controller.js.map