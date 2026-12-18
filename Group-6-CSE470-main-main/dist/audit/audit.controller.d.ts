import { AuditService } from './audit.service.js';
import { AuditQueryDto } from './dto/audit.dto.js';
export declare class AuditController {
    private readonly audit;
    constructor(audit: AuditService);
    list(query: AuditQueryDto): Promise<{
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
    verify(): Promise<{
        at: string;
        valid: boolean;
        checked: number;
        brokenAt: number | null;
        reason: string | null;
    }>;
}
