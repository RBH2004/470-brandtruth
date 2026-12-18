import { DataSource } from 'typeorm';
import { AuditService } from '../audit/audit.service.js';
import type { SessionUser } from '../auth/session-user.js';
import { TrustService } from '../common/trust.service.js';
import { type CaseKind } from '../entities/governance.entities.js';
import { MatchingService } from '../matching/matching.service.js';
import { NotificationService } from '../notification/notification.service.js';
import { SubmissionOutcomeService } from '../submission/submission-outcome.service.js';
import type { DecideCaseDto } from './dto/moderation.dto.js';
export declare const DECISIONS_BY_KIND: Record<CaseKind, Array<{
    value: DecideCaseDto['decision'];
    label: string;
    tone: 'default' | 'destructive' | 'outline';
}>>;
export declare const KIND_LABELS: Record<CaseKind, string>;
export declare class ModerationService {
    private readonly dataSource;
    private readonly outcome;
    private readonly trust;
    private readonly matching;
    private readonly notifications?;
    private readonly audit?;
    constructor(dataSource: DataSource, outcome: SubmissionOutcomeService, trust: TrustService, matching: MatchingService, notifications?: NotificationService | undefined, audit?: AuditService | undefined);
    queue(kind?: CaseKind): Promise<Record<string, any>[]>;
    summary(moderator?: SessionUser): Promise<{
        open: number;
        byKind: Record<string, number>;
        appeals: number;
        appealsYouCanDecide: number;
    }>;
    decide(moderator: SessionUser, kind: CaseKind, caseId: number, dto: DecideCaseDto): Promise<{
        message: string;
        actionId: number;
        success: boolean;
    }>;
    private decideFlag;
    private decideReviewReport;
    private decideConcern;
    recentActions(limit?: number): Promise<{
        id: number;
        at: Date;
        moderator: string;
        kind: CaseKind;
        kindLabel: string;
        decision: string;
        reason: string;
        target: string;
        trustDelta: number | null;
    }[]>;
    private record;
}
