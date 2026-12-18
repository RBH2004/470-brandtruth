export declare class CreateSubmissionDto {
    variantId: number;
    storeId: number;
    price: number;
    observedAt?: string;
    evidenceKind?: 'photo' | 'receipt';
    note?: string;
}
