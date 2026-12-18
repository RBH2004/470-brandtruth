export declare const MASTER_TYPES: readonly ["categories", "units", "regions", "channels", "stores"];
export type MasterType = (typeof MASTER_TYPES)[number];
export declare class MasterDataDto {
    name?: string;
    code?: string;
    dimension?: 'mass' | 'volume' | 'count';
    toBase?: number;
    kind?: 'online' | 'in_store';
    channelId?: number;
    regionId?: number;
    deliveryFee?: number;
}
export declare class SetActiveDto {
    active: boolean;
    reason: string;
}
export declare class ChangeRoleDto {
    role: 'customer' | 'moderator';
    reason: string;
}
export declare class UserQueryDto {
    q?: string;
    role?: string;
}
