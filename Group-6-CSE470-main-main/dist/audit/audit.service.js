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
import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { Between, DataSource, LessThanOrEqual, MoreThanOrEqual } from 'typeorm';
import { GENESIS_HASH, hashEntry, verifyChain } from '../common/audit-chain.js';
import { AuditLog } from '../entities/governance.entities.js';
import { User } from '../entities/user.entity.js';
const PAGE_SIZE = 50;
let AuditService = class AuditService {
    dataSource;
    constructor(dataSource) {
        this.dataSource = dataSource;
    }
    async record(entry, manager) {
        if (manager)
            return this.append(manager, entry);
        return this.dataSource.transaction((m) => this.append(m, entry));
    }
    async append(manager, entry) {
        const last = await manager.getRepository(AuditLog).find({ order: { id: 'DESC' }, take: 1 });
        const createdAt = new Date(Math.floor(Date.now() / 1000) * 1000);
        const row = {
            action: entry.action,
            entityType: entry.entityType,
            entityId: entry.entityId === undefined || entry.entityId === null ? null : String(entry.entityId),
            actorId: entry.actor?.id ?? null,
            actorRole: entry.actor?.role ?? (entry.actor ? null : 'system'),
            summary: entry.summary.slice(0, 300),
            details: entry.details ? JSON.stringify(entry.details) : null,
            createdAt,
            previousHash: last[0]?.hash ?? GENESIS_HASH,
        };
        return manager.save(manager.create(AuditLog, { ...row, hash: hashEntry(row) }));
    }
    async list(query) {
        const where = {};
        if (query.actorId)
            where.actorId = query.actorId;
        if (query.entityType)
            where.entityType = query.entityType;
        if (query.entityId)
            where.entityId = query.entityId;
        if (query.action)
            where.action = query.action;
        const from = query.from ? new Date(`${query.from}T00:00:00`) : null;
        const to = query.to ? new Date(`${query.to}T23:59:59`) : null;
        if (from && to)
            where.createdAt = Between(from, to);
        else if (from)
            where.createdAt = MoreThanOrEqual(from);
        else if (to)
            where.createdAt = LessThanOrEqual(to);
        const page = Math.max(1, query.page ?? 1);
        const [rows, total] = await this.dataSource.getRepository(AuditLog).findAndCount({
            where,
            order: { id: 'DESC' },
            skip: (page - 1) * PAGE_SIZE,
            take: PAGE_SIZE,
        });
        const actorIds = [...new Set(rows.map((r) => r.actorId).filter((id) => id !== null))];
        const actors = actorIds.length ? await this.dataSource.getRepository(User).findBy(actorIds.map((id) => ({ id }))) : [];
        const nameOf = new Map(actors.map((a) => [a.id, a.name]));
        return {
            page,
            pageSize: PAGE_SIZE,
            total,
            entries: rows.map((r) => ({
                id: r.id,
                at: r.createdAt,
                action: r.action,
                entityType: r.entityType,
                entityId: r.entityId,
                actor: r.actorId ? { id: r.actorId, name: nameOf.get(r.actorId) ?? `User #${r.actorId}`, role: r.actorRole } : { id: null, name: 'System', role: 'system' },
                summary: r.summary,
                details: r.details ? JSON.parse(r.details) : null,
                hash: r.hash.slice(0, 12),
            })),
            filters: await this.filterOptions(),
        };
    }
    async forEntity(entityType, entityId, manager) {
        const repo = (manager ?? this.dataSource.manager).getRepository(AuditLog);
        return repo.find({ where: { entityType, entityId: String(entityId) }, order: { id: 'ASC' } });
    }
    async verify() {
        const rows = await this.dataSource.getRepository(AuditLog).find({ order: { id: 'ASC' } });
        return { ...verifyChain(rows), at: new Date().toISOString() };
    }
    async filterOptions() {
        const rows = await this.dataSource
            .getRepository(AuditLog)
            .createQueryBuilder('a')
            .select('DISTINCT a.entityType', 'entityType')
            .getRawMany();
        const actions = await this.dataSource
            .getRepository(AuditLog)
            .createQueryBuilder('a')
            .select('DISTINCT a.action', 'action')
            .getRawMany();
        return { entityTypes: rows.map((r) => r.entityType).sort(), actions: actions.map((a) => a.action).sort() };
    }
};
AuditService = __decorate([
    Injectable(),
    __param(0, InjectDataSource()),
    __metadata("design:paramtypes", [DataSource])
], AuditService);
export { AuditService };
//# sourceMappingURL=audit.service.js.map