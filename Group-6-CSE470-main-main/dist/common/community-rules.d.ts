export declare function median(values: number[]): number | null;
export declare function deviationFromMedian(price: number, medianPrice: number): number;
export declare function isSuspiciousPrice(price: number, medianPrice: number | null): boolean;
export declare function isWithinDuplicateWindow(existing: Date, candidate: Date): boolean;
export interface WeightedVote {
    decision: 'confirm' | 'dispute';
    weight: number;
}
export interface VoteSummary {
    confirmScore: number;
    disputeCount: number;
}
export type VoteOutcome = 'verified' | 'moderation' | 'pending';
export declare function summarizeVotes(votes: WeightedVote[]): VoteSummary;
export declare function decideOutcome(summary: VoteSummary): VoteOutcome;
