import { businessRules } from './rules.config.js';
export function levelFor(score) {
    const levels = businessRules.trustLevels;
    let index = 0;
    for (let i = 0; i < levels.length; i += 1)
        if (score >= levels[i].min)
            index = i;
    const next = levels[index + 1];
    return { level: levels[index].level, min: levels[index].min, nextLevel: next?.level ?? null, nextAt: next?.min ?? null };
}
export function badgesFor(stats) {
    const badges = [];
    const decided = stats.verified + stats.rejected;
    if (stats.verified >= 1)
        badges.push({ code: 'first_verified', label: 'First verified price', description: 'One of your prices was verified.' });
    if (stats.verified >= 10)
        badges.push({ code: 'ten_verified', label: '10 verified prices', description: 'Ten of your prices were verified.' });
    if (decided >= 5 && stats.verified / decided >= 0.9)
        badges.push({ code: 'accurate', label: 'Accurate reporter', description: '90 %+ of your decided prices were verified (5+ decided).' });
    if (stats.votes >= 20)
        badges.push({ code: 'verifier', label: 'Community verifier', description: 'Voted on 20+ submissions.' });
    if (stats.votes >= 5 && stats.correctVotes / stats.votes >= 0.8)
        badges.push({ code: 'sharp_eye', label: 'Sharp eye', description: '80 %+ of your votes matched the final outcome (5+ votes).' });
    return badges;
}
export function sourceScore(confirmed, rejected) {
    const score = Math.round(((confirmed + 1) / (confirmed + rejected + 2)) * 1000) / 1000;
    return { score, level: score >= 0.8 ? 'High' : score >= 0.6 ? 'Medium' : 'Low', basis: confirmed + rejected };
}
export function applyDelta(current, delta) {
    const next = Math.min(Math.max(current + delta, businessRules.minTrust), businessRules.maxTrust);
    return Math.round(next * 100) / 100;
}
//# sourceMappingURL=trust-levels.js.map