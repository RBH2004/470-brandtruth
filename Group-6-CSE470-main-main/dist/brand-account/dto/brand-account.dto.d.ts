export declare class CreateBrandApplicationDto {
    brandName: string;
    officialDomain: string;
    contactEmail: string;
    tradeLicenceNumber: string;
    note?: string;
}
export declare class DecideApplicationDto {
    decision: 'approve' | 'reject';
    reason?: string;
}
export declare class InviteMemberDto {
    email: string;
}
