import type { Request, Response } from 'express';
import type { SessionUser } from '../auth/session-user.js';
import { DeleteAccountDto } from './dto/privacy.dto.js';
import { PrivacyService } from './privacy.service.js';
export declare class PrivacyController {
    private readonly privacy;
    constructor(privacy: PrivacyService);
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
    export(user: SessionUser, res: Response): Promise<{
        formatVersion: 1;
        exportedAt: string;
        account: {
            id: number;
            name: string;
            email: string;
            role: import("../entities/user.entity.js").UserRole;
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
        verificationVotes: import("../entities/community.entities.js").VerificationVote[];
        trustScoreEvents: import("../entities/community.entities.js").TrustScoreEvent[];
        watchlistAlerts: import("../entities/engagement.entities.js").WatchlistAlert[];
        notifications: import("../entities/engagement.entities.js").Notification[];
        reviews: import("../entities/engagement.entities.js").Review[];
        reviewReportsFiled: import("../entities/engagement.entities.js").ReviewReport[];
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
        appeals: import("../entities/governance.entities.js").Appeal[];
        dataRequests: import("../entities/governance.entities.js").DataRequest[];
    }>;
    requests(user: SessionUser): Promise<import("../entities/governance.entities.js").DataRequest[]>;
    delete(user: SessionUser, dto: DeleteAccountDto, req: Request): Promise<{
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
