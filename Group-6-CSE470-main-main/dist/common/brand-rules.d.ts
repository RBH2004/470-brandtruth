export declare function normalizeDomain(input: string): string;
export declare function emailMatchesDomain(email: string, domain: string): boolean;
export declare function isFreeMailDomain(domain: string): boolean;
export type ApplicationState = 'Submitted' | 'Approved' | 'Rejected';
export declare function canDecide(state: ApplicationState, decision: 'approve' | 'reject', reason?: string): {
    ok: true;
} | {
    ok: false;
    error: string;
};
export declare function inviteExpiresAt(createdAt: Date): Date;
export type InviteState = 'Pending' | 'Accepted' | 'Revoked' | 'Expired';
export declare function inviteState(invite: {
    expiresAt: Date;
    acceptedAt: Date | null;
    revokedAt: Date | null;
}, now?: Date): InviteState;
