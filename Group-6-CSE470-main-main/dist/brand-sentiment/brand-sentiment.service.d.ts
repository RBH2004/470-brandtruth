import { Repository } from 'typeorm';
import type { BrandContext } from '../brand-access/brand-context.js';
import { type Sentiment } from '../common/sentiment-rules.js';
import { Concern, Review } from '../entities/engagement.entities.js';
import { SentimentClient } from '../review/sentiment.client.js';
export declare class BrandSentimentService {
    private readonly reviews;
    private readonly concerns;
    private readonly ml;
    constructor(reviews: Repository<Review>, concerns: Repository<Concern>, ml: SentimentClient);
    insights(ctx: BrandContext, months?: number, productId?: number, now?: Date): Promise<{
        months: number;
        totals: {
            reviews: number;
            concerns: number;
            value: Record<Sentiment, number> | null;
            suppressed: boolean;
        };
        labelSources: {
            ml: number;
            rules: number;
        };
        trend: {
            month: string;
            positive: number | null;
            neutral: number | null;
            negative: number | null;
            netScore: number | null;
            suppressed: boolean;
        }[];
        themes: {
            theme: string;
            mentions: number | null;
            sentiment: Record<Sentiment, number> | null;
            suppressed: boolean;
        }[];
        pricePerception: {
            mentions: number | null;
            sentiment: Record<Sentiment, number> | null;
            suppressed: boolean;
            quotes: {
                kind: "concern" | "review";
                productName: string;
                sentiment: Sentiment | null;
                text: string;
                date: Date;
            }[];
        };
        products: {
            productId: number;
            productName: string;
            items: number;
            sentiment: Record<Sentiment, number> | null;
            suppressed: boolean;
        }[];
        privacyNote: string;
    }>;
    private labelMissingConcerns;
    private load;
}
