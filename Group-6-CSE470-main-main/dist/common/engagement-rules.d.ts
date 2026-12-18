export type ConcernState = 'Open' | 'Responded' | 'Resolved' | 'Escalated';
export declare function shouldEscalate(concern: {
    status: ConcernState;
    createdAt: Date;
}, now?: Date): boolean;
export declare function canTransition(from: ConcernState, to: ConcernState, actor: 'customer' | 'brand' | 'moderator'): boolean;
export declare function maskedCustomerLabel(concernId: number): string;
export interface RatingSummary {
    average: number | null;
    count: number;
    distribution: Record<1 | 2 | 3 | 4 | 5, number>;
}
export declare function isValidRating(rating: number): boolean;
export declare function ratingSummary(ratings: number[]): RatingSummary;
export declare function stripPii(text: string): string;
