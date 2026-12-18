export type ViolationKind = 'below_map' | 'above_msrp';
export interface MapRuleLike {
    minAdvertisedPrice: number | null;
    msrp: number | null;
}
export declare function checkMapRule(price: number, rule: MapRuleLike): ViolationKind | null;
export declare function validateMapRule(rule: MapRuleLike): string | null;
export type ViolationState = 'New' | 'Acknowledged' | 'Resolved';
export declare function canMoveViolation(from: ViolationState, to: ViolationState): boolean;
export declare function violationGapPercent(price: number, threshold: number): number;
