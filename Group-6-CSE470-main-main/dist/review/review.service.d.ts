import { Repository } from 'typeorm';
import type { SessionUser } from '../auth/session-user.js';
import { Product } from '../entities/catalog.entities.js';
import { User } from '../entities/user.entity.js';
import { ReportStatus, Review, ReviewReport } from '../entities/engagement.entities.js';
import type { ReportReviewDto, ResolveReportDto, UpsertReviewDto } from './dto/review.dto.js';
import { SentimentClient } from './sentiment.client.js';
export declare class ReviewService {
    private readonly reviews;
    private readonly reports;
    private readonly products;
    private readonly users;
    private readonly sentiment;
    constructor(reviews: Repository<Review>, reports: Repository<ReviewReport>, products: Repository<Product>, users: Repository<User>, sentiment: SentimentClient);
    forProduct(productId: number, viewerId?: number): Promise<{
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
    report(user: SessionUser, reviewId: number, dto: ReportReviewDto): Promise<{
        success: boolean;
        message: string;
    }>;
    brandInsightsForUser(userId: number): Promise<{
        totals: Record<import("../common/sentiment-rules.js").Sentiment, number>;
        products: {
            productId: number;
            productName: string;
            reviews: number;
            averageRating: number | null;
            sentiment: Record<import("../common/sentiment-rules.js").Sentiment, number>;
        }[];
    }>;
    brandInsights(brandId: number | null): Promise<{
        totals: Record<import("../common/sentiment-rules.js").Sentiment, number>;
        products: {
            productId: number;
            productName: string;
            reviews: number;
            averageRating: number | null;
            sentiment: Record<import("../common/sentiment-rules.js").Sentiment, number>;
        }[];
    }>;
    openReports(): Promise<{
        id: number;
        reason: string;
        reportedBy: string;
        createdAt: Date;
        review: {
            id: number;
            productName: string;
            author: string;
            rating: number;
            comment: string;
        };
    }[]>;
    resolveReport(moderator: SessionUser, reportId: number, dto: ResolveReportDto): Promise<{
        success: boolean;
        status: ReportStatus;
    }>;
}
