export type Sentiment = 'positive' | 'neutral' | 'negative';
export declare function ruleBasedSentiment(text: string): Sentiment;
export declare function sentimentCounts(labels: Array<Sentiment | null>): Record<Sentiment, number>;
