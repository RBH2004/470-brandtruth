import { DataSource, type ObjectLiteral } from 'typeorm';
import { AuditService } from '../audit/audit.service.js';
import type { SessionUser } from '../auth/session-user.js';
import { Category, Channel, Region, Store, Unit } from '../entities/catalog.entities.js';
import type { MasterDataDto, MasterType } from './dto/admin.dto.js';
type Row = ObjectLiteral & {
    id: number;
    active: boolean;
};
export declare class MasterDataService {
    private readonly dataSource;
    private readonly audit?;
    constructor(dataSource: DataSource, audit?: AuditService | undefined);
    list(type: MasterType): Promise<{
        usage: number;
        id: number;
        active: boolean;
    }[]>;
    options(): Promise<{
        categories: Category[];
        units: Unit[];
        regions: Region[];
        channels: Channel[];
        stores: Store[];
    }>;
    create(type: MasterType, dto: MasterDataDto, actor: SessionUser): Promise<Row>;
    update(type: MasterType, id: number, dto: MasterDataDto, actor: SessionUser): Promise<Row>;
    setActive(type: MasterType, id: number, active: boolean, reason: string, actor: SessionUser): Promise<Row>;
    remove(type: MasterType, id: number, actor: SessionUser): Promise<{
        deleted: boolean;
    }>;
    private find;
    private validate;
    private ensureUnique;
    private usage;
    private usageCounts;
}
export {};
