/**
 * Unit tests for the pure B1–B10 rules (no database). Each "hand calculation"
 * case is worked out in the comment next to it, as the acceptance criteria ask.
 */
import { describe, expect, it } from 'vitest';
import { canDecide, emailMatchesDomain, inviteExpiresAt, inviteState, isFreeMailDomain, normalizeDomain } from './brand-rules.js';
import { invoiceNumber, limitError, luhnValid, sandboxCharge } from './billing-rules.js';
import { priceIndex, suggestEquivalents, weeklyIndexSeries } from './benchmark-rules.js';
import { parseCsv, toCsv } from './csv.js';
import { describeElasticity, fitLogLog, predictQuantity } from './elasticity.js';
import { computeGatewayScores, isSha256Hex } from './gateway-score.js';
import { canMoveViolation, checkMapRule, validateMapRule } from './map-rules.js';
import { validateFeedRow, type FeedLookups } from './price-feed-rules.js';
import { distinctCount, suppressSmallGroup } from './privacy-rules.js';
import { percentChange, promotionWindows } from './promotion-performance.js';
import { extractThemes, isPriceMention } from './themes.js';

const DAY = 86_400_000;

describe('B1 brand verification rules', () => {
  it('normalizes domains and matches official-domain emails only', () => {
    expect(normalizeDomain('https://www.Samsung.com/bd/')).toBe('samsung.com');
    expect(emailMatchesDomain('rep@samsung.com', 'samsung.com')).toBe(true);
    expect(emailMatchesDomain('rep@bd.samsung.com', 'www.samsung.com')).toBe(true);
    expect(emailMatchesDomain('rep@gmail.com', 'samsung.com')).toBe(false);
    expect(emailMatchesDomain('rep@notsamsung.com', 'samsung.com')).toBe(false);
    expect(isFreeMailDomain('gmail.com')).toBe(true);
  });

  it('moves Submitted to Approved or Rejected (with a reason) only once', () => {
    expect(canDecide('Submitted', 'approve')).toEqual({ ok: true });
    expect(canDecide('Submitted', 'reject', '')).toMatchObject({ ok: false });
    expect(canDecide('Submitted', 'reject', 'Licence number does not match the trade register.')).toEqual({ ok: true });
    expect(canDecide('Approved', 'reject', 'too late')).toMatchObject({ ok: false });
  });

  it('expires invites after 72 hours', () => {
    const created = new Date('2026-12-01T10:00:00Z');
    const expiresAt = inviteExpiresAt(created);
    expect(expiresAt.toISOString()).toBe('2026-12-04T10:00:00.000Z');
    const invite = { expiresAt, acceptedAt: null, revokedAt: null };
    expect(inviteState(invite, new Date('2026-12-04T09:59:00Z'))).toBe('Pending');
    expect(inviteState(invite, new Date('2026-12-04T10:01:00Z'))).toBe('Expired');
    expect(inviteState({ ...invite, acceptedAt: created }, new Date('2026-12-09'))).toBe('Accepted');
  });
});

describe('B2 price feed CSV', () => {
  const lookups: FeedLookups = {
    skus: new Map([['SM-A155', 11]]),
    channels: new Set(['online marketplace', 'brand website', 'physical shop']),
    stores: new Map([
      ['daraz', { id: 1, channel: 'online marketplace' }],
      ['star tech', { id: 2, channel: 'physical shop' }],
    ]),
    brandStoreId: 9,
  };

  it('parses quoted fields and lower-cases headers', () => {
    const csv = parseCsv('SKU,Channel,Store,Price\n"SM-A155",online marketplace,Daraz,"21,499"\n');
    expect(csv.headers).toEqual(['sku', 'channel', 'store', 'price']);
    expect(csv.rows[0]).toEqual({ line: 2, values: { sku: 'SM-A155', channel: 'online marketplace', store: 'Daraz', price: '21,499' } });
    expect(toCsv(['a', 'b'], [['x, y', 1]])).toBe('a,b\n"x, y",1');
  });

  it('accepts a valid row and fills in the brand store for brand-website rows', () => {
    expect(validateFeedRow({ sku: 'sm-a155', channel: 'Online marketplace', store: 'Daraz', price: '21,499' }, lookups)).toEqual({ ok: true, variantId: 11, storeId: 1, price: 21499, sku: 'SM-A155' });
    expect(validateFeedRow({ sku: 'SM-A155', channel: 'brand website', store: '', price: '21999' }, lookups)).toMatchObject({ ok: true, storeId: 9 });
  });

  it.each([
    [{ sku: '', channel: 'online marketplace', store: 'Daraz', price: '10' }, 'Missing SKU'],
    [{ sku: 'X-1', channel: 'online marketplace', store: 'Daraz', price: '10' }, 'Unknown SKU'],
    [{ sku: 'SM-A155', channel: 'telepathy', store: 'Daraz', price: '10' }, 'Unknown channel'],
    [{ sku: 'SM-A155', channel: 'online marketplace', store: 'Daraz', price: '-5' }, 'Negative price'],
    [{ sku: 'SM-A155', channel: 'physical shop', store: 'Daraz', price: '10' }, 'not a physical shop'],
    [{ sku: 'SM-A155', channel: 'online marketplace', store: 'Nowhere', price: '10' }, 'Unknown store'],
  ])('rejects %o with "%s"', (row, reason) => {
    const result = validateFeedRow(row, lookups);
    expect(result.ok).toBe(false);
    expect((result as { reason: string }).reason).toContain(reason);
  });
});

describe('B3 price index', () => {
  it('matches a hand calculation: 21,000 / avg(20,000, 22,000, 18,000) × 100 = 105', () => {
    expect(priceIndex(21000, [20000, 22000, 18000])).toBe(105);
    expect(priceIndex(18000, [20000])).toBe(90);
    expect(priceIndex(null, [1])).toBeNull();
    expect(priceIndex(10, [])).toBeNull();
  });

  it('suggests same-category, other-brand products within ±35 %', () => {
    const own = { productId: 1, brandId: 1, categoryId: 7, price: 20000 };
    const out = suggestEquivalents(own, [
      { productId: 2, name: 'A', brand: 'X', brandId: 2, categoryId: 7, price: 21000 },
      { productId: 3, name: 'B', brand: 'Y', brandId: 3, categoryId: 7, price: 40000 }, // too far
      { productId: 4, name: 'C', brand: 'Own', brandId: 1, categoryId: 7, price: 20000 }, // own brand
      { productId: 5, name: 'D', brand: 'Z', brandId: 4, categoryId: 8, price: 20000 }, // other category
      { productId: 6, name: 'E', brand: 'W', brandId: 5, categoryId: 7, price: 18000 },
    ]);
    expect(out.map((p) => p.productId)).toEqual([2, 6]);
    expect(out[0].gapPercent).toBe(5);
  });

  it('builds a weekly gap series', () => {
    const from = new Date('2026-01-01');
    const to = new Date('2026-01-15');
    const s = weeklyIndexSeries(
      [{ date: new Date('2026-01-02'), price: 110 }, { date: new Date('2026-01-09'), price: 100 }],
      [{ date: new Date('2026-01-03'), price: 100 }, { date: new Date('2026-01-10'), price: 100 }],
      from,
      to,
    );
    expect(s.map((w) => w.index)).toEqual([110, 100]);
    expect(s[0].gapPercent).toBe(10);
  });
});

describe('B4 MAP rule', () => {
  const rule = { minAdvertisedPrice: 20000, msrp: 23000 };
  it('flags prices below MAP and above MSRP', () => {
    expect(checkMapRule(19999, rule)).toBe('below_map');
    expect(checkMapRule(20000, rule)).toBeNull();
    expect(checkMapRule(23001, rule)).toBe('above_msrp');
    expect(checkMapRule(1, { minAdvertisedPrice: null, msrp: 5 })).toBeNull();
  });
  it('validates rules and violation state changes', () => {
    expect(validateMapRule({ minAdvertisedPrice: null, msrp: null })).toMatch(/Set a/);
    expect(validateMapRule({ minAdvertisedPrice: 5, msrp: 4 })).toMatch(/cannot be above/);
    expect(canMoveViolation('New', 'Acknowledged')).toBe(true);
    expect(canMoveViolation('Acknowledged', 'Resolved')).toBe(true);
    expect(canMoveViolation('Resolved', 'New')).toBe(false);
    expect(canMoveViolation('Acknowledged', 'New')).toBe(false);
  });
});

describe('B5/B8 privacy', () => {
  it('suppresses aggregates of fewer than 5 customers', () => {
    expect(suppressSmallGroup(12, 4)).toEqual({ value: null, suppressed: true });
    expect(suppressSmallGroup(12, 5)).toEqual({ value: 12, suppressed: false });
    expect(distinctCount(['a', 'a', 'b', null, ''])).toBe(2);
  });
});

describe('B6 gateway score', () => {
  /*
   * Hand calculation, 4 customers:
   *   c1: P1 (day 0, 100), P2 (day 10, 200)  -> first P1, repeats, follow-on 200, path P1->P2
   *   c2: P1 (day 0, 100)                      -> first P1, no repeat
   *   c3: P2 (day 0), P2 (day 100)             -> first P2, day 100 is outside 90 days
   *   c4: P3 (day 0, 50), P1 (day 30, 100), P2 (day 40, 200) -> first P3, follow-on 300, path P3->P1
   * P1: share 2/4 = .5, repeat 1/2 = .5, follow-on 200, normalized 200/300 = .6667 -> score .1667
   * P3: share .25, repeat 1, follow-on 300, normalized 1 -> score .25
   * P2: share .25, repeat 0 -> score 0
   */
  const d = (n: number) => new Date(Date.UTC(2026, 0, 1) + n * DAY);
  const lines = [
    { customer: 'c1', productId: 1, date: d(0), amount: 100 },
    { customer: 'c1', productId: 2, date: d(10), amount: 200 },
    { customer: 'c2', productId: 1, date: d(0), amount: 100 },
    { customer: 'c3', productId: 2, date: d(0), amount: 200 },
    { customer: 'c3', productId: 2, date: d(100), amount: 200 },
    { customer: 'c4', productId: 3, date: d(0), amount: 50 },
    { customer: 'c4', productId: 1, date: d(30), amount: 100 },
    { customer: 'c4', productId: 2, date: d(40), amount: 200 },
  ];
  it('ranks products as in the hand calculation', () => {
    const rows = computeGatewayScores(lines);
    expect(rows.map((r) => r.productId)).toEqual([3, 1, 2]);
    expect(rows[0]).toMatchObject({ firstBuyers: 1, firstPurchaseShare: 0.25, repeatRate: 1, avgFollowOnSpend: 300, score: 0.25 });
    expect(rows[1]).toMatchObject({ firstBuyers: 2, firstPurchaseShare: 0.5, repeatRate: 0.5, avgFollowOnSpend: 200, normalizedFollowOn: 0.6667, score: 0.1667 });
    expect(rows[2].score).toBe(0);
    expect(rows[1].paths).toEqual([{ toProductId: 2, customers: 1 }]);
  });
  it('only accepts SHA-256 customer ids', () => {
    expect(isSha256Hex('a'.repeat(64))).toBe(true);
    expect(isSha256Hex('nabila@example.com')).toBe(false);
  });
});

describe('B7 promotion windows', () => {
  it('uses before/after windows as long as the promotion', () => {
    const w = promotionWindows(new Date('2026-03-10'), new Date('2026-03-17'));
    expect(w.lengthDays).toBe(7);
    expect(w.before.from.toISOString().slice(0, 10)).toBe('2026-03-03');
    expect(w.after.to.toISOString().slice(0, 10)).toBe('2026-03-24');
    expect(percentChange(200, 250)).toBe(25);
    expect(percentChange(0, 5)).toBeNull();
  });
});

describe('B8 themes', () => {
  it('tags price and delivery themes', () => {
    expect(extractThemes('Good value but delivery was late')).toEqual(['price', 'delivery']);
    expect(isPriceMention('The discount was fake')).toBe(true);
    expect(isPriceMention('Battery lasts two days')).toBe(false);
  });
});

describe('B9 log-log elasticity', () => {
  it('recovers a known elasticity of -2 exactly', () => {
    // quantity = 1e6 · price^-2
    const pts = [100, 120, 140, 160, 180, 200, 220, 240, 260, 280].map((p) => ({ price: p, quantity: 1e6 * p ** -2 }));
    const model = fitLogLog(pts)!;
    expect(model.elasticity).toBeCloseTo(-2, 3);
    expect(model.r2).toBeCloseTo(1, 3);
    expect(model.warning).toBeNull();
    expect(predictQuantity(model, 100)).toBeCloseTo(100, 0);
    expect(describeElasticity(model.elasticity)).toMatch(/Elastic/);
  });
  it('warns under 10 points and refuses a flat price', () => {
    expect(fitLogLog([{ price: 1, quantity: 5 }, { price: 2, quantity: 3 }, { price: 3, quantity: 2 }])!.warning).toMatch(/Only 3/);
    expect(fitLogLog([{ price: 5, quantity: 1 }, { price: 5, quantity: 2 }, { price: 5, quantity: 3 }])).toBeNull();
  });
});

describe('B10 payment sandbox and limits', () => {
  it('checks Luhn and the sandbox test cards', () => {
    expect(luhnValid('4242 4242 4242 4242')).toBe(true);
    expect(luhnValid('4242 4242 4242 4241')).toBe(false);
    expect(sandboxCharge('4242424242424242', 'r1')).toEqual({ status: 'succeeded', reference: 'r1' });
    expect(sandboxCharge('4000 0000 0000 0002', 'r2')).toMatchObject({ status: 'failed' });
    expect(sandboxCharge('1234', 'r3')).toMatchObject({ status: 'failed', reason: 'Invalid card number.' });
  });
  it('formats invoice numbers and plan-limit errors', () => {
    expect(invoiceNumber(new Date('2026-12-14'), 7)).toBe('BT-INV-2026-0007');
    expect(limitError('tracked competitors', 3, 1, 3, 'Free')).toMatch(/allows 3/);
    expect(limitError('tracked competitors', 2, 1, 3, 'Free')).toBeNull();
  });
});
