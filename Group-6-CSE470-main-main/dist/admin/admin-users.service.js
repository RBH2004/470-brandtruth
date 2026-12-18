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
import { BadRequestException, ForbiddenException, Injectable, NotFoundException, Optional } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { AuditService } from '../audit/audit.service.js';
import { levelFor } from '../common/trust-levels.js';
import { User, UserRole } from '../entities/user.entity.js';
let AdminUsersService = class AdminUsersService {
    dataSource;
    audit;
    constructor(dataSource, audit) {
        this.dataSource = dataSource;
        this.audit = audit;
    }
    async list(q, role) {
        const qb = this.dataSource.getRepository(User).createQueryBuilder('u').orderBy('u.id', 'ASC').take(200);
        if (q?.trim())
            qb.andWhere('(LOWER(u.name) LIKE :q OR LOWER(u.email) LIKE :q)', { q: `%${q.trim().toLowerCase()}%` });
        if (role)
            qb.andWhere('u.role = :role', { role });
        const users = await qb.getMany();
        return users.map((u) => ({ id: u.id, name: u.name, email: u.email, role: u.role, trustScore: u.trustScore, level: levelFor(u.trustScore).level, brandId: u.brandId, deleted: Boolean(u.deletedAt), createdAt: u.createdAt }));
    }
    async changeRole(actor, userId, role, reason) {
        if (actor.id === userId)
            throw new ForbiddenException('You cannot change your own role.');
        return this.dataSource.transaction(async (m) => {
            const user = await m.findOneBy(User, { id: userId });
            if (!user || user.deletedAt)
                throw new NotFoundException('User not found.');
            if (user.role !== UserRole.Customer && user.role !== UserRole.Moderator) {
                throw new BadRequestException('Only customers and moderators can be switched here. Brand roles come from brand verification (B1).');
            }
            if (user.role === role)
                return { id: user.id, role: user.role };
            await m.update(User, userId, { role: role });
            await this.audit?.record({ action: 'user.role_changed', entityType: 'user', entityId: userId, actor, summary: `Changed ${user.name} from ${user.role} to ${role}: ${reason}`, details: { from: user.role, to: role, reason } }, m);
            return { id: user.id, role };
        });
    }
};
AdminUsersService = __decorate([
    Injectable(),
    __param(0, InjectDataSource()),
    __param(1, Optional()),
    __metadata("design:paramtypes", [DataSource,
        AuditService])
], AdminUsersService);
export { AdminUsersService };
//# sourceMappingURL=admin-users.service.js.map