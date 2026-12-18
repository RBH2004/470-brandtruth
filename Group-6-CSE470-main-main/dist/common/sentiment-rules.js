const POSITIVE = ['great', 'good', 'excellent', 'happy', 'love', 'best', 'cheap', 'cheaper', 'reliable', 'worth', 'fresh', 'genuine', 'recommend', 'perfect', 'fair', 'satisfied', 'amazing', 'nice', 'fast', 'original', 'value'];
const NEGATIVE = ['bad', 'poor', 'fake', 'expensive', 'overpriced', 'terrible', 'worst', 'broke', 'broken', 'damaged', 'expired', 'scam', 'misleading', 'late', 'wrong', 'waste', 'disappointed', 'lie', 'refund', 'flimsy', 'stopped'];
const NEGATIONS = ['not', 'no', 'never', "don't", 'dont', "isn't", "wasn't", "didn't"];
export function ruleBasedSentiment(text) {
    const words = text.toLowerCase().match(/[a-z']+/g) ?? [];
    let score = 0;
    words.forEach((word, index) => {
        const negated = index > 0 && NEGATIONS.includes(words[index - 1]);
        const value = POSITIVE.includes(word) ? 1 : NEGATIVE.includes(word) ? -1 : 0;
        score += negated ? -value : value;
    });
    return score > 0 ? 'positive' : score < 0 ? 'negative' : 'neutral';
}
export function sentimentCounts(labels) {
    const counts = { positive: 0, neutral: 0, negative: 0 };
    for (const label of labels)
        if (label)
            counts[label] += 1;
    return counts;
}
//# sourceMappingURL=sentiment-rules.js.map