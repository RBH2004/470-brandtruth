import { type Sentiment } from '../common/sentiment-rules.js';
export interface SentimentResult {
    label: Sentiment;
    confidence: number | null;
    source: 'ml' | 'rules';
}
export declare class SentimentClient {
    private readonly logger;
    private readonly baseUrl;
    classify(texts: string[]): Promise<SentimentResult[]>;
}
