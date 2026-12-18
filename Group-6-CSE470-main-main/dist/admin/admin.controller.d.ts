import type { SessionUser } from '../auth/session-user.js';
import { UserRole } from '../entities/user.entity.js';
import { AdminHealthService } from './admin-health.service.js';
import { AdminUsersService } from './admin-users.service.js';
import { ChangeRoleDto, MasterDataDto, SetActiveDto, UserQueryDto } from './dto/admin.dto.js';
import { MasterDataService } from './master-data.service.js';
export declare class AdminController {
    private readonly health;
    private readonly masterData;
    private readonly users;
    constructor(health: AdminHealthService, masterData: MasterDataService, users: AdminUsersService);
    healthMetrics(): Promise<{
        generatedAt: string;
        windowDays: number;
        coverage: {
            variantsWithRecentVerifiedPrice: number;
            totalVariants: number;
            pct: number | null;
        };
        verification: {
            verified: number;
            rejected: number;
            pct: number | null;
            pending: number;
            underReview: number;
        };
        moderation: {
            openFlags: number;
            flagsByKind: {
                [k: string]: number;
            };
            openReviewReports: number;
            escalatedConcerns: number;
            totalOpenCases: number;
            openAppeals: number;
        };
        pendingBrandApplications: number;
        matching: {
            pendingReview: number;
            autoMatched: number;
        };
        users: {
            byRole: {
                [k: string]: number;
            };
            deleted: number;
        };
        activity: {
            observationsLast7Days: number;
            submissionsLast7Days: number;
        };
        masterData: {
            activeStores: number;
            inactiveStores: number;
            listings: number;
        };
        forecasts: {
            variants: number;
            minObservations: 30;
        };
        pythonService: {
            status: string;
            models: {} | null;
        } | {
            status: string;
            models?: undefined;
        };
        auditChain: {
            at: string;
            valid: boolean;
            checked: number;
            brokenAt: number | null;
            reason: string | null;
        } | null;
    }>;
    list(type: string): Promise<{
        usage: number;
        id: number;
        active: boolean;
    }[]>;
    create(type: string, dto: MasterDataDto, user: SessionUser): Promise<import("typeorm").ObjectLiteral & {
        id: number;
        active: boolean;
    }>;
    update(type: string, id: number, dto: MasterDataDto, user: SessionUser): Promise<import("typeorm").ObjectLiteral & {
        id: number;
        active: boolean;
    }>;
    setActive(type: string, id: number, dto: SetActiveDto, user: SessionUser): Promise<import("typeorm").ObjectLiteral & {
        id: number;
        active: boolean;
    }>;
    remove(type: string, id: number, user: SessionUser): Promise<{
        deleted: boolean;
    }>;
    listUsers(query: UserQueryDto): Promise<{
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
    changeRole(id: number, dto: ChangeRoleDto, user: SessionUser): Promise<{
        id: number;
        role: "customer" | "moderator";
    }>;
}
export declare class MasterDataOptionsController {
    private readonly masterData;
    constructor(masterData: MasterDataService);
    options(): Promise<{
        categories: import("../entities/catalog.entities.js").Category[];
        units: import("../entities/catalog.entities.js").Unit[];
        regions: import("../entities/catalog.entities.js").Region[];
        channels: import("../entities/catalog.entities.js").Channel[];
        stores: import("../entities/catalog.entities.js").Store[];
    }>;
}
