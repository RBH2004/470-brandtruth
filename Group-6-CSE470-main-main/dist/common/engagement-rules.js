import { businessRules } from './rules.config.js';
const DAY_MS = 24 * 60 * 60 * 1000;
export function shouldEscalate(concern, now = new Date()) {
    if (concern.status !== 'Open')
        return false;
    return now.getTime() - concern.createdAt.getTime() >= businessRules.escalationDays * DAY_MS;
}
export function canTransition(from, to, actor) {
    if (from === to)
        return false;
    if (from === 'Resolved')
        return false;
    if (actor === 'brand')
        return to === 'Responded' && (from === 'Open' || from === 'Escalated');
    if (actor === 'customer')
        return to === 'Resolved';
    return to === 'Resolved' || to === 'Responded';
}
export function maskedCustomerLabel(concernId) {
    return `Customer #C-${String(concernId).padStart(4, '0')}`;
}
export function isValidRating(rating) {
    return Number.isInteger(rating) && rating >= businessRules.minRating && rating <= businessRules.maxRating;
}
export function ratingSummary(ratings) {
    const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    for (const rating of ratings) {
        if (isValidRating(rating))
            distribution[rating] += 1;
    }
    const valid = ratings.filter(isValidRating);
    const average = valid.length ? Math.round((valid.reduce((sum, r) => sum + r, 0) / valid.length) * 10) / 10 : null;
    return { average, count: valid.length, distribution };
}
export function stripPii(text) {
    return text
        .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '[email removed]')
        .replace(/(\+?88)?0?1[3-9]\d{2}[-\s]?\d{6}\b/g, '[phone removed]');
}
//# sourceMappingURL=engagement-rules.js.map