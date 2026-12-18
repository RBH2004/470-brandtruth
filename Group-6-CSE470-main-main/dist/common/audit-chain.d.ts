export interface ChainEntry {
    id?: number;
    previousHash: string;
    action: string;
    entityType: string;
    entityId: string | null;
    actorId: number | null;
    summary: string;
    details: string | null;
    createdAt: Date;
    hash: string;
}
export declare const GENESIS_HASH: string;
export declare function hashEntry(entry: Omit<ChainEntry, 'hash' | 'id'>): string;
export declare function verifyChain(entries: ChainEntry[]): {
    valid: boolean;
    checked: number;
    brokenAt: number | null;
    reason: string | null;
};
