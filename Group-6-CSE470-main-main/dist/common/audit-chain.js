import { createHash } from 'node:crypto';
export const GENESIS_HASH = '0'.repeat(64);
export function hashEntry(entry) {
    const payload = [
        entry.previousHash,
        entry.action,
        entry.entityType,
        entry.entityId ?? '',
        entry.actorId ?? '',
        entry.summary,
        entry.details ?? '',
        new Date(entry.createdAt).toISOString(),
    ].join('|');
    return createHash('sha256').update(payload).digest('hex');
}
export function verifyChain(entries) {
    let previous = GENESIS_HASH;
    for (const entry of entries) {
        if (entry.previousHash !== previous)
            return { valid: false, checked: entries.length, brokenAt: entry.id ?? null, reason: 'An entry before this one was changed or deleted.' };
        if (hashEntry(entry) !== entry.hash)
            return { valid: false, checked: entries.length, brokenAt: entry.id ?? null, reason: 'This entry was changed after it was written.' };
        previous = entry.hash;
    }
    return { valid: true, checked: entries.length, brokenAt: null, reason: null };
}
//# sourceMappingURL=audit-chain.js.map