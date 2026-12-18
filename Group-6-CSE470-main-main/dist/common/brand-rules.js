import { businessRules } from './rules.config.js';
const HOUR_MS = 60 * 60 * 1000;
export function normalizeDomain(input) {
    const host = input
        .trim()
        .toLowerCase()
        .replace(/^[a-z]+:\/\//, '')
        .replace(/^www\./, '')
        .split(/[/?#:]/)[0];
    return /^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(host) ? host : '';
}
export function emailMatchesDomain(email, domain) {
    const official = normalizeDomain(domain);
    const at = email.trim().toLowerCase().split('@');
    if (!official || at.length !== 2 || !at[1])
        return false;
    const host = at[1];
    return host === official || host.endsWith(`.${official}`);
}
const FREE_MAIL = ['gmail.com', 'yahoo.com', 'outlook.com', 'hotmail.com', 'live.com', 'icloud.com', 'proton.me', 'protonmail.com'];
export function isFreeMailDomain(domain) {
    return FREE_MAIL.includes(normalizeDomain(domain));
}
export function canDecide(state, decision, reason) {
    if (state !== 'Submitted')
        return { ok: false, error: `This application is already ${state}.` };
    if (decision === 'reject' && !(reason && reason.trim().length >= 5))
        return { ok: false, error: 'A rejection needs a reason (at least 5 characters).' };
    return { ok: true };
}
export function inviteExpiresAt(createdAt) {
    return new Date(createdAt.getTime() + businessRules.inviteExpiryHours * HOUR_MS);
}
export function inviteState(invite, now = new Date()) {
    if (invite.acceptedAt)
        return 'Accepted';
    if (invite.revokedAt)
        return 'Revoked';
    if (now.getTime() > invite.expiresAt.getTime())
        return 'Expired';
    return 'Pending';
}
//# sourceMappingURL=brand-rules.js.map