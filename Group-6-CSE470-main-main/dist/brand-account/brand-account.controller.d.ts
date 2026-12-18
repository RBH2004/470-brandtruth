import type { Response } from 'express';
import type { SessionUser } from '../auth/session-user.js';
import { type BrandContext } from '../brand-access/brand-context.js';
import { ApplicationStatus } from '../entities/brand.entities.js';
import { UserRole } from '../entities/user.entity.js';
import type { UploadedEvidenceFile } from '../submission/evidence-storage.service.js';
import { BrandApplicationService } from './brand-application.service.js';
import { BrandTeamService } from './brand-team.service.js';
import { CreateBrandApplicationDto, DecideApplicationDto, InviteMemberDto } from './dto/brand-account.dto.js';
export declare class BrandApplicationController {
    private readonly applications;
    private readonly team;
    constructor(applications: BrandApplicationService, team: BrandTeamService);
    apply(user: SessionUser, dto: CreateBrandApplicationDto, licence?: UploadedEvidenceFile): Promise<{
        success: boolean;
        message: string;
        application: {
            id: number;
            brandName: string;
            officialDomain: string;
            contactEmail: string;
            tradeLicenceNumber: string;
            hasLicence: boolean;
            note: string | null;
            status: ApplicationStatus;
            rejectionReason: string | null;
            reviewedAt: Date | null;
            createdAt: Date;
        };
    }>;
    mine(user: SessionUser): Promise<{
        id: number;
        brandName: string;
        officialDomain: string;
        contactEmail: string;
        tradeLicenceNumber: string;
        hasLicence: boolean;
        note: string | null;
        status: ApplicationStatus;
        rejectionReason: string | null;
        reviewedAt: Date | null;
        createdAt: Date;
    }[]>;
    invites(user: SessionUser): Promise<{
        token: string;
        brand: string;
        expiresAt: Date;
    }[]>;
    accept(user: SessionUser, token: string): Promise<{
        success: boolean;
        message: string;
    }>;
}
export declare class BrandApprovalController {
    private readonly applications;
    constructor(applications: BrandApplicationService);
    list(status?: string): Promise<{
        applicant: {
            id: number;
            name: string;
            email: string;
        };
        id: number;
        brandName: string;
        officialDomain: string;
        contactEmail: string;
        tradeLicenceNumber: string;
        hasLicence: boolean;
        note: string | null;
        status: ApplicationStatus;
        rejectionReason: string | null;
        reviewedAt: Date | null;
        createdAt: Date;
    }[]>;
    decide(admin: SessionUser, id: number, dto: DecideApplicationDto): Promise<{
        success: boolean;
        status: ApplicationStatus.Rejected;
        brandId?: undefined;
    } | {
        success: boolean;
        status: ApplicationStatus;
        brandId: number;
    }>;
    licence(id: number, res: Response): Promise<void>;
}
export declare class BrandWorkspaceController {
    private readonly team;
    constructor(team: BrandTeamService);
    workspace(ctx: BrandContext): Promise<{
        brand: {
            id: number;
            name: string;
            officialDomain: string | null;
            verifiedAt: Date | null;
        };
        me: {
            id: number;
            role: "brand_admin" | "brand_analyst";
            isAdmin: boolean;
        };
        plan: {
            code: string;
            name: string;
        };
        application: {
            id: number;
            status: ApplicationStatus;
            tradeLicenceNumber: string;
            reviewedAt: Date | null;
        } | null;
        members: {
            id: number;
            name: string;
            email: string;
            role: UserRole;
            joinedAt: Date;
        }[];
        invites: {
            id: number;
            email: string;
            state: import("../common/brand-rules.js").InviteState;
            expiresAt: Date;
            createdAt: Date;
            link: string | undefined;
        }[];
    }>;
    invite(ctx: BrandContext, dto: InviteMemberDto): Promise<{
        success: boolean;
        message: string;
        link: string;
        expiresAt: Date;
    }>;
    revoke(ctx: BrandContext, id: number): Promise<{
        success: boolean;
    }>;
    remove(ctx: BrandContext, userId: number): Promise<{
        success: boolean;
    }>;
}
