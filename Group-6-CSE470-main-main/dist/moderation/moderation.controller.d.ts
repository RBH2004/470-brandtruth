import type { SessionUser } from '../auth/session-user.js';
import type { CaseKind } from '../entities/governance.entities.js';
import { AppealService } from './appeal.service.js';
import { CreateAppealDto, DecideAppealDto, DecideCaseDto, ResolveFlagDto } from './dto/moderation.dto.js';
import { ModerationService } from './moderation.service.js';
export declare class ModerationController {
    private readonly moderation;
    private readonly appeals;
    constructor(moderation: ModerationService, appeals: AppealService);
    cases(kind?: string): Promise<Record<string, any>[]>;
    summary(user: SessionUser): Promise<{
        open: number;
        byKind: Record<string, number>;
        appeals: number;
        appealsYouCanDecide: number;
    }>;
    decide(user: SessionUser, kind: string, id: number, dto: DecideCaseDto): Promise<{
        message: string;
        actionId: number;
        success: boolean;
    }>;
    actions(): Promise<{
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
    openAppeals(user: SessionUser): Promise<{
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
    decideAppeal(user: SessionUser, id: number, dto: DecideAppealDto): Promise<{
        success: boolean;
        status: import("../entities/governance.entities.js").AppealStatus.Upheld | import("../entities/governance.entities.js").AppealStatus.Overturned;
        message: string;
    }>;
    resolveFlag(user: SessionUser, id: number, dto: ResolveFlagDto): Promise<{
        message: string;
        actionId: number;
        success: boolean;
    }>;
}
export declare class MyDecisionsController {
    private readonly appeals;
    constructor(appeals: AppealService);
    list(user: SessionUser): Promise<{
        id: number;
        at: Date;
        kind: CaseKind;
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
            status: import("../entities/governance.entities.js").AppealStatus;
            reason: string;
            decisionReason: string | null;
            decidedAt: Date | null;
        } | null;
    }[]>;
    appeal(user: SessionUser, actionId: number, dto: CreateAppealDto): Promise<{
        success: boolean;
        appeal: {
            id: number;
            status: import("../entities/governance.entities.js").AppealStatus;
        };
        message: string;
    }>;
}
