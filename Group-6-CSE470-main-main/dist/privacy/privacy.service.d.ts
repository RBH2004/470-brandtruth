import { DataSource } from 'typeorm';
import { AuditService } from '../audit/audit.service.js';
import { TrustScoreEvent, VerificationVote } from '../entities/community.entities.js';
import { Notification, Review, ReviewReport, WatchlistAlert } from '../entities/engagement.entities.js';
import { Appeal, DataRequest } from '../entities/governance.entities.js';
import { UserRole } from '../entities/user.entity.js';
export declare class PrivacyService {
    private readonly dataSource;
    private readonly audit?;
    constructor(dataSource: DataSource, audit?: AuditService | undefined);
    rules(): {
        minAggregateCustomers: 5;
        exportFormatVersion: 1;
        deletion: {
            removed: string[];
            anonymized: string[];
            kept: string[];
        };
        piiStripping: string;
    };
    export(userId: number): Promise<{
        formatVersion: 1;
        exportedAt: string;
        account: {
            id: number;
            name: string;
            email: string;
            role: UserRole;
            trustScore: number;
            brandId: number | null;
            createdAt: Date;
        };
        priceSubmissions: {
            id: number;
            product: string;
            variant: string;
            store: string;
            price: number;
            status: import("../entities/community.entities.js").SubmissionStatus;
            createdAt: Date;
            evidence: {
                kind: "photo" | "receipt";
                originalName: string;
                mimeType: string;
                sizeBytes: number;
            }[];
        }[];
        verificationVotes: VerificationVote[];
        trustScoreEvents: TrustScoreEvent[];
        watchlistAlerts: WatchlistAlert[];
        notifications: Notification[];
        reviews: Review[];
        reviewReportsFiled: ReviewReport[];
        concerns: {
            id: number;
            product: string;
            type: string;
            message: string;
            status: import("../entities/engagement.entities.js").ConcernStatus;
            createdAt: Date;
            messages: {
                from: string;
                body: string;
                createdAt: Date;
            }[];
        }[];
        baskets: {
            id: number;
            name: string;
            items: {
                product: string;
                variant: string;
                quantity: number;
            }[];
        }[];
        moderationDecisionsAboutYou: {
            id: number;
            caseKind: import("../entities/governance.entities.js").CaseKind;
            decision: string;
            reason: string;
            trustDelta: number | null;
            createdAt: Date;
        }[];
        appeals: Appeal[];
        dataRequests: DataRequest[];
    }>;
    requests(userId: number): Promise<DataRequest[]>;
    deleteAccount(userId: number, password: string): Promise<{
        removed: {
            watchlistAlerts: number;
            baskets: number;
            notifications: number;
        };
        scrubbedReviews: number;
        kept: {
            priceSubmissions: number;
            verificationVotes: number;
        };
        deleted: boolean;
    }>;
}
