import { DataSource } from 'typeorm';
import { AuditService } from '../audit/audit.service.js';
import type { SessionUser } from '../auth/session-user.js';
import { TrustService } from '../common/trust.service.js';
import { AppealStatus } from '../entities/governance.entities.js';
import { NotificationService } from '../notification/notification.service.js';
import { SubmissionOutcomeService } from '../submission/submission-outcome.service.js';
import type { CreateAppealDto, DecideAppealDto } from './dto/moderation.dto.js';
export declare class AppealService {
    private readonly dataSource;
    private readonly outcome;
    private readonly trust;
    private readonly notifications?;
    private readonly audit?;
    constructor(dataSource: DataSource, outcome: SubmissionOutcomeService, trust: TrustService, notifications?: NotificationService | undefined, audit?: AuditService | undefined);
    myDecisions(user: SessionUser): Promise<{
        id: number;
        at: Date;
        kind: import("../entities/governance.entities.js").CaseKind;
        kindLabel: string;
        decision: string;
        reason: string;
        target: string;
        trustDelta: number | null;
        appealable: boolean;
        appealDeadline: Date | null;
        canAppeal: boolean;
        appeal: {
            id: number;
            status: AppealStatus;
            reason: string;
            decisionReason: string | null;
            decidedAt: Date | null;
        } | null;
    }[]>;
    create(user: SessionUser, actionId: number, dto: CreateAppealDto): Promise<{
        success: boolean;
        appeal: {
            id: number;
            status: AppealStatus;
        };
        message: string;
    }>;
    openAppeals(moderator: SessionUser): Promise<{
        id: number;
        at: Date;
        reason: string;
        appellant: {
            id: number;
            name: string;
        };
        action: {
            id: number;
            kindLabel: string;
            decision: string;
            reason: string;
            target: string;
            moderator: string;
            at: Date;
            trustDelta: number | null;
        };
        canDecide: boolean;
    }[]>;
    decide(moderator: SessionUser, appealId: number, dto: DecideAppealDto): Promise<{
        success: boolean;
        status: AppealStatus.Upheld | AppealStatus.Overturned;
        message: string;
    }>;
    private reverse;
}
