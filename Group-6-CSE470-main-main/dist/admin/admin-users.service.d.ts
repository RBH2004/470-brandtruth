import { DataSource } from 'typeorm';
import { AuditService } from '../audit/audit.service.js';
import type { SessionUser } from '../auth/session-user.js';
import { UserRole } from '../entities/user.entity.js';
export declare class AdminUsersService {
    private readonly dataSource;
    private readonly audit?;
    constructor(dataSource: DataSource, audit?: AuditService | undefined);
    list(q?: string, role?: string): Promise<{
        id: number;
        name: string;
        email: string;
        role: UserRole;
        trustScore: number;
        level: import("../common/trust-levels.js").TrustLevel;
        brandId: number | null;
        deleted: boolean;
        createdAt: Date;
    }[]>;
    changeRole(actor: SessionUser, userId: number, role: 'customer' | 'moderator', reason: string): Promise<{
        id: number;
        role: "customer" | "moderator";
    }>;
}
