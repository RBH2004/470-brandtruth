import type { SessionUser } from '../auth/session-user.js';
import { ReportReviewDto, UpsertReviewDto } from './dto/review.dto.js';
import { ReviewService } from './review.service.js';
export declare class ReviewController {
    private readonly reviews;
    constructor(reviews: ReviewService);
    list(productId: number, user?: SessionUser): Promise<{
        summary: {
            sentiment: Record<import("../common/sentiment-rules.js").Sentiment, number>;
            average: number | null;
            count: number;
            distribution: Record<1 | 2 | 3 | 4 | 5, number>;
        };
        myReview: {
            id: number;
            user: string;
            rating: number;
            valueRating: number | null;
            comment: string;
            sentiment: "positive" | "neutral" | "negative" | null;
            sentimentSource: "rules" | "ml" | null;
            createdAt: Date;
            edited: boolean;
            mine: boolean;
        } | null;
        reviews: {
            id: number;
            user: string;
            rating: number;
            valueRating: number | null;
            comment: string;
            sentiment: "positive" | "neutral" | "negative" | null;
            sentimentSource: "rules" | "ml" | null;
            createdAt: Date;
            edited: boolean;
            mine: boolean;
        }[];
    }>;
    upsert(user: SessionUser, productId: number, dto: UpsertReviewDto): Promise<{
        success: boolean;
        edited: boolean;
        review: {
            id: number;
            rating: number;
            comment: string;
            sentiment: "positive" | "neutral" | "negative";
            sentimentSource: "rules" | "ml";
        };
    }>;
    remove(user: SessionUser, productId: number): Promise<{
        success: boolean;
    }>;
    insights(user: SessionUser): Promise<{
        totals: Record<import("../common/sentiment-rules.js").Sentiment, number>;
        products: {
            productId: number;
            productName: string;
            reviews: number;
            averageRating: number | null;
            sentiment: Record<import("../common/sentiment-rules.js").Sentiment, number>;
        }[];
    }>;
    report(user: SessionUser, id: number, dto: ReportReviewDto): Promise<{
        success: boolean;
        message: string;
    }>;
}
