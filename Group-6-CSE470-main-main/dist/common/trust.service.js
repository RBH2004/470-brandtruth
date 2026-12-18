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
import { Injectable, Optional } from '@nestjs/common';
import { AuditService } from '../audit/audit.service.js';
import { TrustScoreEvent } from '../entities/community.entities.js';
import { User } from '../entities/user.entity.js';
import { businessRules } from './rules.config.js';
import { applyDelta } from './trust-levels.js';
let TrustService = class TrustService {
    audit;
    constructor(audit) {
        this.audit = audit;
    }
    updateTrust(currentTrust, accepted) {
        const delta = accepted ? businessRules.trustRewardVerified : -businessRules.trustPenaltyRejected;
        return applyDelta(currentTrust, delta);
    }
    async applyOutcome(manager, userId, accepted, reason, submissionId = null) {
        const delta = accepted ? businessRules.trustRewardVerified : -businessRules.trustPenaltyRejected;
        return this.adjust(manager, userId, delta, reason, submissionId);
    }
    async adjust(manager, userId, delta, reason, submissionId = null) {
        const user = await manager.findOneByOrFail(User, { id: userId });
        const before = user.trustScore;
        const after = applyDelta(before, delta);
        user.trustScore = after;
        await manager.save(user);
        const applied = Math.round((after - before) * 100) / 100;
        await manager.save(manager.create(TrustScoreEvent, { userId, delta: applied, scoreAfter: after, reason, submissionId }));
        await this.audit?.record({ action: 'trust.changed', entityType: 'user', entityId: userId, summary: `Trust ${before.toFixed(2)} → ${after.toFixed(2)}: ${reason}`, details: { before, after, delta: applied, submissionId } }, manager);
        return after;
    }
};
TrustService = __decorate([
    Injectable(),
    __param(0, Optional()),
    __metadata("design:paramtypes", [AuditService])
], TrustService);
export { TrustService };
//# sourceMappingURL=trust.service.js.map