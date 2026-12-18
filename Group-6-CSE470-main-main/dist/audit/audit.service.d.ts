import { DataSource, type EntityManager } from 'typeorm';
import { AuditLog } from '../entities/governance.entities.js';
export interface AuditEntryInput {
    action: string;
    entityType: string;
    entityId?: string | number | null;
    actor?: {
        id: number;
        role?: string;
    } | null;
    summary: string;
    details?: Record<string, unknown> | null;
}
export interface AuditQuery {
    actorId?: number;
    entityType?: string;
    entityId?: string;
    action?: string;
    from?: string;
    to?: string;
    page?: number;
}
export declare class AuditService {
    private readonly dataSource;
    constructor(dataSource: DataSource);
    record(entry: AuditEntryInput, manager?: EntityManager): Promise<AuditLog>;
    private append;
    list(query: AuditQuery): Promise<{
        page: number;
        pageSize: number;
        total: number;
        entries: {
            id: number;
            at: Date;
            action: string;
            entityType: string;
            entityId: string | null;
            actor: {
                id: number;
                name: string;
                role: string | null;
            } | {
                id: null;
                name: string;
                role: string;
            };
            summary: string;
            details: any;
            hash: string;
        }[];
        filters: {
            entityTypes: string[];
            actions: string[];
        };
    }>;
    forEntity(entityType: string, entityId: string | number, manager?: EntityManager): Promise<AuditLog[]>;
    verify(): Promise<{
        at: string;
        valid: boolean;
        checked: number;
        brokenAt: number | null;
        reason: string | null;
    }>;
    private filterOptions;
}
