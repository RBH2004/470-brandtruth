import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { detectBursts, findCollusionPairs, outlierSeverity, zScore } from './anomaly-rules.js';
import { GENESIS_HASH, hashEntry, verifyChain } from './audit-chain.js';
import { dailySeries, directionOf, forecastFromObservations, holtForecast, mape } from './forecast.js';
import { decideMatch, evaluatePairs, findBestMatch, isValidGtin, similarity } from './matching-rules.js';
import { PriceNormalizationService } from './price-normalization.service.js';
import { channelGaps } from './reconciliation.js';
import { businessRules } from './rules.config.js';
import { applyDelta, badgesFor, levelFor, sourceScore } from './trust-levels.js';
const DAY_MS = 86_400_000;
describe('P1 product matching', () => {
    it('scores the same phone written differently as a confident match', () => {
        const s = similarity({ title: 'SAMSUNG Galaxy A05 4GB / 128GB Official', brand: 'Samsung' }, { title: 'Galaxy A05 4GB/128GB', brand: 'Samsung' });
        expect(s.score).toBeGreaterThanOrEqual(businessRules.matchAutoThreshold);
    });
    it('keeps different models (A05 vs A15) apart', () => {
        const s = similarity({ title: 'Galaxy A05 4GB/128GB', brand: 'Samsung' }, { title: 'Galaxy A15 4GB/128GB', brand: 'Samsung' });
        expect(s.modelConflict).toBe(true);
        expect(decideMatch(s.score)).not.toBe('auto');
    });
    it('applies the thresholds: >= 0.85 auto, 0.60–0.85 review, < 0.60 new', () => {
        expect(decideMatch(0.85)).toBe('auto');
        expect(decideMatch(0.84)).toBe('review');
        expect(decideMatch(0.6)).toBe('review');
        expect(decideMatch(0.59)).toBe('new');
        expect(decideMatch(0.1, true)).toBe('auto');
    });
    it('validates GTIN check digits and matches an exact GTIN first', () => {
        expect(isValidGtin('8900000079193')).toBe(true);
        expect(isValidGtin('8900000079190')).toBe(false);
        const catalog = [
            { variantId: 1, productId: 1, title: 'Galaxy A05 4GB/128GB', brand: 'Samsung', gtin: '8900000079193' },
            { variantId: 2, productId: 2, title: 'Something else', brand: 'Other', gtin: null },
        ];
        const best = findBestMatch({ title: 'totally different words', brand: 'x', gtin: '8900000079193' }, catalog);
        expect(best.method).toBe('gtin');
        expect(best.entry?.variantId).toBe(1);
        expect(best.decision).toBe('auto');
    });
    it(`reaches the precision target on the labelled set (${businessRules.matchMinTestPairs}+ pairs)`, () => {
        const csv = readFileSync(join(process.cwd(), 'python-service', 'data', 'match_pairs.csv'), 'utf8').trim().split(/\r?\n/).slice(1);
        const pairs = csv.map((line) => {
            const [lt, lb, rt, rb, m] = line.split(',');
            return { left: { title: lt, brand: lb }, right: { title: rt, brand: rb }, isMatch: m.trim() === '1' };
        });
        expect(pairs.length).toBeGreaterThanOrEqual(businessRules.matchMinTestPairs);
        const result = evaluatePairs(pairs);
        expect(result.precision).toBeGreaterThanOrEqual(0.95);
    });
});
describe('P2 normalization and reconciliation', () => {
    const svc = new PriceNormalizationService();
    it('parses multipacks and single packs', () => {
        expect(svc.parsePack('2 x 500 g')).toEqual({ count: 2, amount: 500, unit: 'g' });
        expect(svc.parsePack('1.25 Litre')).toEqual({ count: 1, amount: 1.25, unit: 'l' });
        expect(svc.parsePack('6 pcs')).toEqual({ count: 6, amount: 1, unit: 'pcs' });
        expect(svc.parsePack('a bag')).toBeNull();
    });
    it('adds VAT and delivery, then divides by the full multipack size', () => {
        const r = svc.normalizeOffer({ price: 480, pack: '2 x 500 g', vatIncluded: false, deliveryFee: 60 });
        expect(r.vatAdded).toBe(24);
        expect(r.total).toBe(564);
        expect(r.perUnit).toBe(564);
        expect(r.perUnitLabel).toBe('kg');
    });
    it('rejects mismatched units with a message', () => {
        expect(() => svc.normalizeOffer({ price: 100, pack: '500 g', compareUnit: 'l' })).toThrow(/Mismatched units/);
        expect(() => svc.normalizeOffer({ price: 100, pack: 'one bag' })).toThrow(/Unrecognised pack/);
    });
    it('computes the online vs in-store gap per region from medians', () => {
        const gaps = channelGaps([
            { price: 100, channelKind: 'online', region: 'Dhaka' },
            { price: 110, channelKind: 'online', region: 'Dhaka' },
            { price: 120, channelKind: 'in_store', region: 'Dhaka' },
            { price: 100, channelKind: 'in_store', region: 'Sylhet' },
        ]);
        expect(gaps.onlineMedian).toBe(105);
        const dhaka = gaps.regions.find((r) => r.region === 'Dhaka');
        expect(dhaka.gap).toBe(15);
        expect(dhaka.cheaper).toBe('online');
        expect(gaps.regions.find((r) => r.region === 'Sylhet').cheaper).toBe('in_store');
    });
});
describe('P3 manipulation detection', () => {
    const history = [100, 101, 99, 100, 102, 98, 100, 101];
    it('flags a price more than 3 standard deviations from the 30-day verified mean', () => {
        expect(zScore(100, history).outlier).toBe(false);
        const low = zScore(80, history);
        expect(low.outlier).toBe(true);
        expect(low.z).toBeLessThan(-3);
        expect(outlierSeverity(low.z)).toBeGreaterThanOrEqual(3);
    });
    it('needs at least 5 verified prices', () => {
        expect(zScore(10, [100, 100, 100]).z).toBeNull();
    });
    it('flags more than 10 submissions inside one hour, not 10', () => {
        const at = (min) => new Date(Date.UTC(2026, 0, 1, 10, min));
        const ten = Array.from({ length: 10 }, (_, i) => ({ userId: 1, createdAt: at(i * 5) }));
        expect(detectBursts(ten)).toHaveLength(0);
        const eleven = [...ten, { userId: 1, createdAt: at(55) }];
        expect(detectBursts(eleven)[0].count).toBe(11);
        const spread = Array.from({ length: 11 }, (_, i) => ({ userId: 2, createdAt: at(i * 7) }));
        expect(detectBursts(spread)).toHaveLength(0);
    });
    it('flags two accounts that confirmed each other 3+ times in total', () => {
        expect(findCollusionPairs([{ voterId: 1, authorId: 2 }, { voterId: 2, authorId: 1 }])).toHaveLength(0);
        const pairs = findCollusionPairs([{ voterId: 1, authorId: 2 }, { voterId: 2, authorId: 1 }, { voterId: 1, authorId: 2 }]);
        expect(pairs).toHaveLength(1);
        expect(pairs[0].total).toBe(3);
        expect(findCollusionPairs([{ voterId: 1, authorId: 3 }, { voterId: 1, authorId: 3 }, { voterId: 1, authorId: 3 }])).toHaveLength(0);
    });
});
describe('P4 trust levels', () => {
    it('maps scores to levels at the documented thresholds', () => {
        expect(levelFor(0.5).level).toBe('Restricted');
        expect(levelFor(1.0).level).toBe('Newcomer');
        expect(levelFor(1.2).level).toBe('Contributor');
        expect(levelFor(2.0).level).toBe('Trusted');
        expect(levelFor(3.0)).toMatchObject({ level: 'Guardian', nextLevel: null });
    });
    it('clamps trust between 0.2 and 3.0', () => {
        expect(applyDelta(2.9, 0.5)).toBe(3);
        expect(applyDelta(0.3, -0.5)).toBe(0.2);
        expect(applyDelta(1, 0.2)).toBe(1.2);
    });
    it('awards badges from stats', () => {
        const codes = badgesFor({ verified: 10, rejected: 0, pending: 0, votes: 20, correctVotes: 18 }).map((b) => b.code);
        expect(codes).toEqual(expect.arrayContaining(['first_verified', 'ten_verified', 'accurate', 'verifier', 'sharp_eye']));
        expect(badgesFor({ verified: 0, rejected: 0, pending: 0, votes: 0, correctVotes: 0 })).toHaveLength(0);
    });
    it('scores sources with a Laplace-smoothed ratio', () => {
        expect(sourceScore(0, 0).score).toBe(0.5);
        expect(sourceScore(98, 0).level).toBe('High');
        expect(sourceScore(5, 5).level).toBe('Low');
    });
});
describe('P5 forecast', () => {
    it('fills missing days with the last known daily median', () => {
        const d = (n) => new Date(Date.UTC(2026, 0, n, 12));
        const series = dailySeries([{ date: d(1), price: 10 }, { date: d(1), price: 20 }, { date: d(3), price: 30 }]);
        expect(series.map((s) => s.price)).toEqual([15, 15, 30]);
    });
    it('extends a linear trend and measures MAPE', () => {
        const values = Array.from({ length: 40 }, (_, i) => 100 + i);
        const next = holtForecast(values, 3);
        expect(next[0]).toBeGreaterThan(139);
        expect(next[2]).toBeGreaterThan(next[0]);
        expect(mape([100, 200], [110, 180])).toBe(10);
    });
    it('labels direction with a ±2% stable band', () => {
        expect(directionOf(-2.5)).toBe('likely_to_drop');
        expect(directionOf(1.9)).toBe('stable');
        expect(directionOf(3)).toBe('likely_to_rise');
    });
    it('only forecasts with 30+ observations and reports a backtest error', () => {
        const start = Date.UTC(2026, 0, 1);
        const obs = (n, slope) => Array.from({ length: n }, (_, i) => ({ date: new Date(start + i * DAY_MS), price: 1000 + slope * i }));
        expect(forecastFromObservations(obs(29, 1)).eligible).toBe(false);
        const rising = forecastFromObservations(obs(60, 5));
        expect(rising.eligible).toBe(true);
        expect(rising.direction).toBe('likely_to_rise');
        expect(rising.points).toHaveLength(businessRules.forecastHorizonDays);
        expect(rising.mape).not.toBeNull();
        expect(rising.mape).toBeLessThan(5);
    });
});
describe('P8 audit hash chain', () => {
    const entry = (previousHash, summary, id) => {
        const base = { previousHash, action: 'x.y', entityType: 'thing', entityId: String(id), actorId: 1, summary, details: null, createdAt: new Date(Date.UTC(2026, 0, 1, 0, 0, id)) };
        return { id, ...base, hash: hashEntry(base) };
    };
    it('verifies an intact chain and detects edits and deletions', () => {
        const a = entry(GENESIS_HASH, 'first', 1);
        const b = entry(a.hash, 'second', 2);
        const c = entry(b.hash, 'third', 3);
        expect(verifyChain([a, b, c]).valid).toBe(true);
        expect(verifyChain([a, { ...b, summary: 'edited' }, c])).toMatchObject({ valid: false, brokenAt: 2 });
        expect(verifyChain([a, c])).toMatchObject({ valid: false, brokenAt: 3 });
    });
});
//# sourceMappingURL=platform-rules.spec.js.map