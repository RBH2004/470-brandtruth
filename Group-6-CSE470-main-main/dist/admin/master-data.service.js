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
import { BadRequestException, ConflictException, Injectable, NotFoundException, Optional } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { AuditService } from '../audit/audit.service.js';
import { Category, Channel, Listing, Product, ProductVariant, Region, Store, Unit } from '../entities/catalog.entities.js';
const ENTITY = {
    categories: Category,
    units: Unit,
    regions: Region,
    channels: Channel,
    stores: Store,
};
const SINGULAR = { categories: 'category', units: 'unit', regions: 'region', channels: 'channel', stores: 'store' };
let MasterDataService = class MasterDataService {
    dataSource;
    audit;
    constructor(dataSource, audit) {
        this.dataSource = dataSource;
        this.audit = audit;
    }
    async list(type) {
        const m = this.dataSource.manager;
        const rows = (await m.find(ENTITY[type], {
            relations: type === 'stores' ? { channel: true, region: true } : undefined,
            order: { name: 'ASC' },
        }));
        const usage = await this.usageCounts(m, type);
        return rows.map((row) => ({ ...row, usage: usage.get(row.id) ?? 0 }));
    }
    async options() {
        const m = this.dataSource.manager;
        const [categories, units, regions, channels, stores] = await Promise.all([
            m.find(Category, { where: { active: true }, order: { name: 'ASC' } }),
            m.find(Unit, { where: { active: true }, order: { code: 'ASC' } }),
            m.find(Region, { where: { active: true }, order: { name: 'ASC' } }),
            m.find(Channel, { where: { active: true }, order: { name: 'ASC' } }),
            m.find(Store, { where: { active: true }, relations: { channel: true, region: true }, order: { name: 'ASC' } }),
        ]);
        return { categories, units, regions, channels, stores };
    }
    async create(type, dto, actor) {
        return this.dataSource.transaction(async (m) => {
            const values = await this.validate(m, type, dto, true);
            await this.ensureUnique(m, type, values);
            const row = (await m.save(m.create(ENTITY[type], { ...values, active: true })));
            await this.audit?.record({ action: `${SINGULAR[type]}.created`, entityType: SINGULAR[type], entityId: row.id, actor, summary: `Created ${SINGULAR[type]} "${row.name ?? row.code}"`, details: values }, m);
            return row;
        });
    }
    async update(type, id, dto, actor) {
        return this.dataSource.transaction(async (m) => {
            const row = await this.find(m, type, id);
            const values = await this.validate(m, type, dto, false);
            if (type === 'units' && values.dimension && values.dimension !== row.dimension && (await this.usage(m, type, id)) > 0) {
                throw new BadRequestException('This unit is used by product variants, so its dimension cannot change.');
            }
            if (type === 'channels' && values.kind && values.kind !== row.kind && (await this.usage(m, type, id)) > 0) {
                throw new BadRequestException('Stores use this channel, so its kind cannot change.');
            }
            await this.ensureUnique(m, type, values, id);
            const before = { ...row };
            await m.update(ENTITY[type], id, values);
            await this.audit?.record({ action: `${SINGULAR[type]}.updated`, entityType: SINGULAR[type], entityId: id, actor, summary: `Updated ${SINGULAR[type]} "${row.name ?? row.code}"`, details: { before: strip(before), after: values } }, m);
            return this.find(m, type, id);
        });
    }
    async setActive(type, id, active, reason, actor) {
        return this.dataSource.transaction(async (m) => {
            const row = await this.find(m, type, id);
            if (row.active === active)
                return row;
            await m.update(ENTITY[type], id, { active });
            const verb = active ? 'reactivated' : 'deactivated';
            await this.audit?.record({ action: `${SINGULAR[type]}.${verb}`, entityType: SINGULAR[type], entityId: id, actor, summary: `${capitalize(verb)} ${SINGULAR[type]} "${row.name ?? row.code}": ${reason}`, details: { reason, usage: await this.usage(m, type, id) } }, m);
            return { ...row, active };
        });
    }
    async remove(type, id, actor) {
        return this.dataSource.transaction(async (m) => {
            const row = await this.find(m, type, id);
            const used = await this.usage(m, type, id);
            if (used > 0)
                throw new ConflictException(`This ${SINGULAR[type]} is used by ${used} record(s). Deactivate it instead so history is kept.`);
            await m.delete(ENTITY[type], id);
            await this.audit?.record({ action: `${SINGULAR[type]}.deleted`, entityType: SINGULAR[type], entityId: id, actor, summary: `Deleted unused ${SINGULAR[type]} "${row.name ?? row.code}"` }, m);
            return { deleted: true };
        });
    }
    async find(m, type, id) {
        const row = (await m.findOne(ENTITY[type], { where: { id } }));
        if (!row)
            throw new NotFoundException(`${capitalize(SINGULAR[type])} not found.`);
        return row;
    }
    async validate(m, type, dto, creating) {
        const need = (field) => {
            if (creating && (dto[field] === undefined || dto[field] === null || dto[field] === ''))
                throw new BadRequestException(`${String(field)} is required.`);
        };
        const pick = (fields) => Object.fromEntries(fields.filter((f) => dto[f] !== undefined).map((f) => [f, typeof dto[f] === 'string' ? dto[f].trim() : dto[f]]));
        switch (type) {
            case 'categories':
            case 'regions':
                need('name');
                return pick(['name']);
            case 'units':
                ['code', 'name', 'dimension', 'toBase'].forEach((f) => need(f));
                return pick(['code', 'name', 'dimension', 'toBase']);
            case 'channels':
                need('name');
                need('kind');
                return pick(['name', 'kind']);
            case 'stores': {
                need('name');
                need('channelId');
                need('regionId');
                if (dto.channelId !== undefined && !(await m.findOneBy(Channel, { id: dto.channelId, active: true })))
                    throw new BadRequestException('Choose an active channel from the master data.');
                if (dto.regionId !== undefined && !(await m.findOneBy(Region, { id: dto.regionId, active: true })))
                    throw new BadRequestException('Choose an active region from the master data.');
                return pick(['name', 'channelId', 'regionId', 'deliveryFee']);
            }
        }
    }
    async ensureUnique(m, type, values, exceptId) {
        const key = type === 'units' ? 'code' : 'name';
        const value = values[key];
        if (value === undefined)
            return;
        const existing = (await m.findOne(ENTITY[type], { where: { [key]: value } }));
        if (existing && existing.id !== exceptId)
            throw new ConflictException(`A ${SINGULAR[type]} called "${value}" already exists.`);
    }
    async usage(m, type, id) {
        return (await this.usageCounts(m, type, id)).get(id) ?? 0;
    }
    async usageCounts(m, type, onlyId) {
        const [entity, column] = type === 'categories' ? [Product, 'categoryId'] : type === 'units' ? [ProductVariant, 'unitId'] : type === 'regions' ? [Store, 'regionId'] : type === 'channels' ? [Store, 'channelId'] : [Listing, 'storeId'];
        const qb = m.getRepository(entity).createQueryBuilder('t').select(`t.${column}`, 'id').addSelect('COUNT(*)', 'n').groupBy(`t.${column}`);
        if (onlyId !== undefined)
            qb.where(`t.${column} = :id`, { id: onlyId });
        const rows = await qb.getRawMany();
        return new Map(rows.map((r) => [Number(r.id), Number(r.n)]));
    }
};
MasterDataService = __decorate([
    Injectable(),
    __param(0, InjectDataSource()),
    __param(1, Optional()),
    __metadata("design:paramtypes", [DataSource,
        AuditService])
], MasterDataService);
export { MasterDataService };
function capitalize(text) {
    return text.charAt(0).toUpperCase() + text.slice(1);
}
function strip(row) {
    const { channel: _c, region: _r, ...rest } = row;
    return rest;
}
//# sourceMappingURL=master-data.service.js.map