export declare class UpsertMapRuleDto {
    minAdvertisedPrice?: number | null;
    msrp?: number | null;
    active?: boolean;
}
export declare class UpdateViolationDto {
    status: 'Acknowledged' | 'Resolved';
    note?: string;
}
export declare class ViolationQueryDto {
    status?: 'New' | 'Acknowledged' | 'Resolved' | 'open';
    channel?: string;
    region?: string;
    kind?: 'below_map' | 'above_msrp';
}
