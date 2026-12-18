import type { SessionUser } from '../auth/session-user.js';
import { ReputationService } from './reputation.service.js';
export declare class ReputationController {
    private readonly reputation;
    constructor(reputation: ReputationService);
    me(user: SessionUser): Promise<{
        progressToNext: number;
        stats: import("../common/trust-levels.js").ContributorStats;
        acceptanceRate: number | null;
        badges: import("../common/trust-levels.js").Badge[];
        history: {
            id: number;
            at: Date;
            delta: number;
            scoreAfter: number;
            reason: string;
        }[];
        rules: {
            baseline: 1;
            min: 0.2;
            max: 3;
            rewardVerified: 0.2;
            penaltyRejected: 0.3;
            restoreOnAppeal: 0.3;
            penaltyManipulation: 0.5;
            levels: readonly [{
                readonly level: "Restricted";
                readonly min: 0;
            }, {
                readonly level: "Newcomer";
                readonly min: 0.6;
            }, {
                readonly level: "Contributor";
                readonly min: 1.2;
            }, {
                readonly level: "Trusted";
                readonly min: 2;
            }, {
                readonly level: "Guardian";
                readonly min: 2.6;
            }];
            formula: string;
            sourceFormula: string;
        };
        level: import("../common/trust-levels.js").TrustLevel;
        min: number;
        nextLevel: import("../common/trust-levels.js").TrustLevel | null;
        nextAt: number | null;
        userId: number;
        name: string;
        trustScore: number;
        voteWeight: number;
    }>;
    leaderboard(): Promise<{
        userId: number;
        name: string;
        trustScore: number;
        level: import("../common/trust-levels.js").TrustLevel;
        verified: number;
        badges: number;
    }[]>;
    sources(): Promise<{
        score: number;
        level: "High" | "Medium" | "Low";
        basis: number;
        storeId: number;
        store: string;
        channel: string;
        active: boolean;
        confirmed: number;
        unconfirmed: number;
    }[]>;
    rules(): {
        baseline: 1;
        min: 0.2;
        max: 3;
        rewardVerified: 0.2;
        penaltyRejected: 0.3;
        restoreOnAppeal: 0.3;
        penaltyManipulation: 0.5;
        levels: readonly [{
            readonly level: "Restricted";
            readonly min: 0;
        }, {
            readonly level: "Newcomer";
            readonly min: 0.6;
        }, {
            readonly level: "Contributor";
            readonly min: 1.2;
        }, {
            readonly level: "Trusted";
            readonly min: 2;
        }, {
            readonly level: "Guardian";
            readonly min: 2.6;
        }];
        formula: string;
        sourceFormula: string;
    };
}
