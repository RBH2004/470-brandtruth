import { type BrandContext } from '../brand-access/brand-context.js';
import { BrandSentimentService } from './brand-sentiment.service.js';
export declare class BrandSentimentController {
    private readonly sentiment;
    constructor(sentiment: BrandSentimentService);
    insights(ctx: BrandContext, months?: string, productId?: string): Promise<{
        months: number;
        totals: {
            reviews: number;
            concerns: number;
            value: Record<import("../common/sentiment-rules.js").Sentiment, number> | null;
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
            sentiment: Record<import("../common/sentiment-rules.js").Sentiment, number> | null;
            suppressed: boolean;
        }[];
        pricePerception: {
            mentions: number | null;
            sentiment: Record<import("../common/sentiment-rules.js").Sentiment, number> | null;
            suppressed: boolean;
            quotes: {
                kind: "concern" | "review";
                productName: string;
                sentiment: import("../common/sentiment-rules.js").Sentiment | null;
                text: string;
                date: Date;
            }[];
        };
        products: {
            productId: number;
            productName: string;
            items: number;
            sentiment: Record<import("../common/sentiment-rules.js").Sentiment, number> | null;
            suppressed: boolean;
        }[];
        privacyNote: string;
    }>;
}
