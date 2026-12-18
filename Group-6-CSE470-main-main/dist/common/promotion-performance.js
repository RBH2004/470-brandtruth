export function promotionWindows(startsAt, endsAt) {
    const length = endsAt.getTime() - startsAt.getTime();
    return {
        before: { from: new Date(startsAt.getTime() - length), to: startsAt },
        during: { from: startsAt, to: endsAt },
        after: { from: endsAt, to: new Date(endsAt.getTime() + length) },
        lengthDays: Math.round((length / 86_400_000) * 10) / 10,
    };
}
export function inWindow(date, w, inclusiveEnd = false) {
    const t = date.getTime();
    return t >= w.from.getTime() && (inclusiveEnd ? t <= w.to.getTime() : t < w.to.getTime());
}
export function percentChange(base, value) {
    if (base === null || value === null || base === 0)
        return null;
    return Math.round(((value - base) / base) * 1000) / 10;
}
//# sourceMappingURL=promotion-performance.js.map