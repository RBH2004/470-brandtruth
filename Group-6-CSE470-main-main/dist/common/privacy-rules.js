import { businessRules } from './rules.config.js';
export function suppressSmallGroup(value, distinctCustomers, minimum = businessRules.minAggregateCustomers) {
    return distinctCustomers >= minimum ? { value, suppressed: false } : { value: null, suppressed: true };
}
export function distinctCount(keys) {
    return new Set(keys.filter((k) => k !== null && k !== undefined && k !== '')).size;
}
//# sourceMappingURL=privacy-rules.js.map