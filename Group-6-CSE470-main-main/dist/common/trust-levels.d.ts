export type TrustLevel = 'Restricted' | 'Newcomer' | 'Contributor' | 'Trusted' | 'Guardian';
export declare function levelFor(score: number): {
    level: TrustLevel;
    min: number;
    nextLevel: TrustLevel | null;
    nextAt: number | null;
};
export interface ContributorStats {
    verified: number;
    rejected: number;
    pending: number;
    votes: number;
    correctVotes: number;
}
export interface Badge {
    code: string;
    label: string;
    description: string;
}
export declare function badgesFor(stats: ContributorStats): Badge[];
export declare function sourceScore(confirmed: number, rejected: number): {
    score: number;
    level: 'High' | 'Medium' | 'Low';
    basis: number;
};
export declare function applyDelta(current: number, delta: number): number;
