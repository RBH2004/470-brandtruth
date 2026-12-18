export declare class UpsertReviewDto {
    rating: number;
    valueRating?: number;
    comment: string;
}
export declare class ReportReviewDto {
    reason: string;
}
export declare class ResolveReportDto {
    decision: 'keep' | 'remove';
}
