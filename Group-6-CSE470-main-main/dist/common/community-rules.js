import { businessRules } from './rules.config.js';
export function median(values) {
    if (values.length === 0)
        return null;
    const sorted = [...values].sort((a, b) => a - b);
    const middle = Math.floor(sorted.length / 2);
    return sorted.length % 2 === 0 ? (sorted[middle - 1] + sorted[middle]) / 2 : sorted[middle];
}
export function deviationFromMedian(price, medianPrice) {
    return Math.abs(price - medianPrice) / medianPrice;
}
export function isSuspiciousPrice(price, medianPrice) {
    if (medianPrice === null || medianPrice <= 0)
        return false;
    return deviationFromMedian(price, medianPrice) > businessRules.maxPercentDeltaForFlag;
}
export function isWithinDuplicateWindow(existing, candidate) {
    const windowMs = businessRules.duplicateWindowHours * 60 * 60 * 1000;
    return Math.abs(existing.getTime() - candidate.getTime()) < windowMs;
}
export function summarizeVotes(votes) {
    const confirmScore = votes.filter((v) => v.decision === 'confirm').reduce((sum, v) => sum + v.weight, 0);
    const disputeCount = votes.filter((v) => v.decision === 'dispute').length;
    return { confirmScore: Math.round(confirmScore * 100) / 100, disputeCount };
}
export function decideOutcome(summary) {
    if (summary.disputeCount >= businessRules.disputesForModeration)
        return 'moderation';
    if (summary.confirmScore >= businessRules.verificationThreshold)
        return 'verified';
    return 'pending';
}
//# sourceMappingURL=community-rules.js.map