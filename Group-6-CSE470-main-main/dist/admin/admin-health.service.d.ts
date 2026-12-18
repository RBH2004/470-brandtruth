import { DataSource } from 'typeorm';
import { AuditService } from '../audit/audit.service.js';
import { MlClient } from '../ml/ml.client.js';
export declare class AdminHealthService {
    private readonly dataSource;
    private readonly ml?;
    private readonly audit?;
    constructor(dataSource: DataSource, ml?: MlClient | undefined, audit?: AuditService | undefined);
    health(): Promise<{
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
}
