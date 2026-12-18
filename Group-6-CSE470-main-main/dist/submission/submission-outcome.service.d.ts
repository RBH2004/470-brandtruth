import type { EntityManager } from 'typeorm';
import { AuditService } from '../audit/audit.service.js';
import type { SessionUser } from '../auth/session-user.js';
import { TrustService } from '../common/trust.service.js';
import { FlagKind, ModerationFlag, PriceSubmission } from '../entities/community.entities.js';
import { ObservationSource, PriceObservation } from '../entities/price-observation.entity.js';
export declare class SubmissionOutcomeService {
    private readonly trustService;
    private readonly audit?;
    constructor(trustService: TrustService, audit?: AuditService | undefined);
    markVerified(manager: EntityManager, submission: PriceSubmission, source: ObservationSource, actor?: SessionUser | null): Promise<PriceObservation>;
    markRejected(manager: EntityManager, submission: PriceSubmission, actor?: SessionUser | null): Promise<void>;
    sendToModeration(manager: EntityManager, submission: PriceSubmission, reason: string, kind?: FlagKind, severity?: number, details?: Record<string, unknown> | null): Promise<ModerationFlag>;
}
