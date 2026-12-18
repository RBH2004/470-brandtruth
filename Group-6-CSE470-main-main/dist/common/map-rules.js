export function checkMapRule(price, rule) {
    if (rule.minAdvertisedPrice !== null && price < rule.minAdvertisedPrice)
        return 'below_map';
    if (rule.msrp !== null && price > rule.msrp)
        return 'above_msrp';
    return null;
}
export function validateMapRule(rule) {
    if (rule.minAdvertisedPrice === null && rule.msrp === null)
        return 'Set a minimum advertised price, an MSRP, or both.';
    if (rule.minAdvertisedPrice !== null && rule.msrp !== null && rule.minAdvertisedPrice > rule.msrp)
        return 'The minimum advertised price cannot be above the MSRP.';
    return null;
}
export function canMoveViolation(from, to) {
    if (from === 'Resolved' || from === to)
        return false;
    if (from === 'New')
        return to === 'Acknowledged' || to === 'Resolved';
    return to === 'Resolved';
}
export function violationGapPercent(price, threshold) {
    return Math.round(((price - threshold) / threshold) * 1000) / 10;
}
//# sourceMappingURL=map-rules.js.map