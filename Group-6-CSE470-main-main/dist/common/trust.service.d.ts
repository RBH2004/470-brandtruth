import type { EntityManager } from 'typeorm';
import { AuditService } from '../audit/audit.service.js';
export declare class TrustService {
    private readonly audit?;
    constructor(audit?: AuditService | undefined);
    updateTrust(currentTrust: number, accepted: boolean): number;
    applyOutcome(manager: EntityManager, userId: number, accepted: boolean, reason: string, submissionId?: number | null): Promise<number>;
    adjust(manager: EntityManager, userId: number, delta: number, reason: string, submissionId?: number | null): Promise<number>;
}
