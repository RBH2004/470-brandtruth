export interface ZScoreResult {
    z: number | null;
    mean: number | null;
    stdDev: number | null;
    points: number;
    outlier: boolean;
}
export declare function zScore(price: number, history: number[]): ZScoreResult;
export declare function outlierSeverity(z: number | null): 1 | 2 | 3 | 4;
export interface BurstResult {
    userId: number;
    count: number;
    windowStart: Date;
    windowEnd: Date;
}
export declare function detectBursts(submissions: Array<{
    userId: number;
    createdAt: Date;
}>): BurstResult[];
export interface CollusionPair {
    userA: number;
    userB: number;
    aConfirmedB: number;
    bConfirmedA: number;
    total: number;
}
export declare function findCollusionPairs(confirms: Array<{
    voterId: number;
    authorId: number;
}>): CollusionPair[];
