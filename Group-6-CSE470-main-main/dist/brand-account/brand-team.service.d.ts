import { Repository } from 'typeorm';
import type { SessionUser } from '../auth/session-user.js';
import type { BrandContext } from '../brand-access/brand-context.js';
import { PlanService } from '../brand-access/plan.service.js';
import { BrandApplication, BrandInvite } from '../entities/brand.entities.js';
import { Brand } from '../entities/catalog.entities.js';
import { User, UserRole } from '../entities/user.entity.js';
import { NotificationService } from '../notification/notification.service.js';
export declare class BrandTeamService {
    private readonly invites;
    private readonly applications;
    private readonly brands;
    private readonly users;
    private readonly plans;
    private readonly notifications;
    constructor(invites: Repository<BrandInvite>, applications: Repository<BrandApplication>, brands: Repository<Brand>, users: Repository<User>, plans: PlanService, notifications: NotificationService);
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
            status: import("../entities/brand.entities.js").ApplicationStatus;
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
    invite(ctx: BrandContext, rawEmail: string): Promise<{
        success: boolean;
        message: string;
        link: string;
        expiresAt: Date;
    }>;
    revoke(ctx: BrandContext, inviteId: number): Promise<{
        success: boolean;
    }>;
    removeMember(ctx: BrandContext, userId: number): Promise<{
        success: boolean;
    }>;
    myInvites(user: SessionUser): Promise<{
        token: string;
        brand: string;
        expiresAt: Date;
    }[]>;
    accept(user: SessionUser, token: string): Promise<{
        success: boolean;
        message: string;
    }>;
    private link;
}
