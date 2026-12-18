/**
 * Seed data for the brand & enterprise features (B1–B10). Called by seed.ts after the
 * catalog, price history and C-feature data exist. Uses its own fixed random seed,
 * so every run gives the same demo data.
 *
 * What it creates (the Samsung brand account is the main demo brand):
 *  B1  Samsung verified (approved application), a Brand Analyst, a pending + an expired invite,
 *      a Submitted application for Pran and a Rejected one for Walton (admin approval demo).
 *  B2  SKU / GTIN / MSRP for every variant, brand-website stores linked to their brand,
 *      one official price-feed upload for Samsung ("Brand-declared" prices).
 *  B3  3 tracked competitors (= the Free plan limit, so the upgrade demo has a reason).
 *  B4  MAP / MSRP rules for Samsung phones, two sellers under MAP, one Acknowledged, one Resolved.
 *  B5  ~6 months of demand events (searches, views, watchlist adds, alert triggers) from 40 shoppers.
 *  B6  An anonymized order-history upload (hashed ids) where Galaxy A05 is the gateway product.
 *  B7  A finished Samsung promotion with a demand bump, plus a running one.
 *  B8  Reviews and concerns spread over 6 months with price, delivery and battery themes.
 *  B9  Demand that falls when the price rises (elasticity ≈ -1.8) so the simulator has a signal.
 *  B10 Free and Pro plans; Samsung starts on Free.
 */
import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { In, type EntityManager } from 'typeorm';
import { actorKey } from '../../analytics/demand-event.service.js';
import { planCatalog } from '../../common/billing-rules.js';
import { inviteExpiresAt } from '../../common/brand-rules.js';
import { DiscountCheckService } from '../../common/discount-check.service.js';
import { checkMapRule } from '../../common/map-rules.js';
import {
  ApplicationStatus,
  Brand,
  BrandApplication,
  BrandInvite,
  Category,
  CompetitorTrack,
  Concern,
  ConcernMessage,
  ConcernStatus,
  DemandEvent,
  Listing,
  MapRule,
  MapViolation,
  Notification,
  ObservationSource,
  OfficialPrice,
  OrderRecord,
  OrderUpload,
  Plan,
  PriceFeedUpload,
  PriceObservation,
  Product,
  ProductVariant,
  Promotion,
  Region,
  Review,
  Store,
  Subscription,
  User,
  UserRole,
  ViolationStatus,
  type DemandEventType,
  type FeedRowReport,
} from '../../entities/index.js';
import { storageHash } from '../../gateway/gateway.service.js';
import type { StoreSeed } from './catalog-data.js';

const DAY_MS = 24 * 60 * 60 * 1000;
const WEEK_MS = 7 * DAY_MS;

let state = 4702;
function random(): number {
  state = (state + 0x6d2b79f5) | 0;
  let t = Math.imul(state ^ (state >>> 15), 1 | state);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const between = (min: number, max: number) => min + random() * (max - min);
const pick = <T>(items: T[]): T => items[Math.floor(random() * items.length)];
const poisson = (mean: number) => {
  // Knuth's method is fine for the small means used here.
  const l = Math.exp(-mean);
  let k = 0;
  let p = 1;
  do {
    k += 1;
    p *= random();
  } while (p > l);
  return k - 1;
};
const sha = (s: string) => createHash('sha256').update(s).digest('hex');
const roundPrice = (price: number) => (price >= 1000 ? Math.round(price / 10) * 10 - 1 : Math.max(1, Math.round(price)));

/** EAN-13 with a valid check digit. */
function gtin13(seed: number): string {
  const body = `890${String(seed).padStart(9, '0')}`.slice(0, 12);
  const sum = [...body].reduce((s, d, i) => s + Number(d) * (i % 2 === 0 ? 1 : 3), 0);
  return body + ((10 - (sum % 10)) % 10);
}

export interface BrandSeedContext {
  users: Record<string, User>;
  passwordHash: string;
  storeSeeds: StoreSeed[];
}

export async function seedBrandFeatures(manager: EntityManager, ctx: BrandSeedContext) {
  const now = Date.now();
  const { users } = ctx;

  // ---------- B10 plans ----------
  const plans = new Map<string, Plan>();
  for (const plan of planCatalog) plans.set(plan.code, await manager.save(manager.create(Plan, plan)));

  // ---------- B2 SKU / GTIN / MSRP + brand stores ----------
  const brands = await manager.find(Brand);
  const brandById = new Map(brands.map((b) => [b.id, b]));
  const variants = await manager.find(ProductVariant, { relations: { product: true, listings: true }, order: { id: 'ASC' } });
  for (const variant of variants) {
    const brand = brandById.get(variant.product.brandId)!;
    const prices = variant.listings.map((l) => l.currentPrice).filter((p): p is number => p !== null);
    const index = variants.filter((v) => v.productId === variant.productId && v.id <= variant.id).length;
    variant.sku = `${brand.name.replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase()}-${String(variant.productId).padStart(4, '0')}-${index}`;
    variant.gtin = gtin13(variant.id * 7919);
    variant.msrp = prices.length ? roundPrice(Math.max(...prices) * 1.04) : null;
  }
  await manager.save(variants, { chunk: 200 });
  for (const seed of ctx.storeSeeds.filter((s) => s.brand)) {
    const brand = brands.find((b) => b.name === seed.brand);
    if (brand) await manager.update(Store, { name: seed.name }, { brandId: brand.id });
  }

  // ---------- B1 brand verification & team ----------
  const samsung = brands.find((b) => b.name === 'Samsung')!;
  await manager.update(Brand, samsung.id, { verified: true, officialDomain: 'samsung.com', verifiedAt: new Date(now - 60 * DAY_MS) });

  const evidenceDir = resolve(process.env.EVIDENCE_DIR ?? join('uploads', 'evidence'));
  await mkdir(evidenceDir, { recursive: true });
  await writeFile(join(evidenceDir, 'seed-trade-licence.pdf'), Buffer.from('%PDF-1.4\n% BrandTruth demo trade licence (placeholder)\n%%EOF\n'));
  const licence = { licenceFile: 'seed-trade-licence.pdf', licenceMimeType: 'application/pdf' };

  const approvedAt = new Date(now - 60 * DAY_MS);
  const samsungApp = await manager.save(
    manager.create(BrandApplication, {
      applicantId: users.brand.id,
      brandName: 'Samsung',
      officialDomain: 'samsung.com',
      contactEmail: 'bd.partner@samsung.com',
      tradeLicenceNumber: 'TRAD/DSCC/045871/2019',
      ...licence,
      status: ApplicationStatus.Approved,
      brandId: samsung.id,
      reviewedById: users.admin.id,
      reviewedAt: approvedAt,
    }),
  );
  await manager.update(BrandApplication, samsungApp.id, { createdAt: new Date(approvedAt.getTime() - 2 * DAY_MS) });

  const analyst = await manager.save(
    manager.create(User, { name: 'Ayesha Analyst', email: 'analyst@brandtruth.test', role: UserRole.BrandAnalyst, brandId: samsung.id, trustScore: 1.0, passwordHash: ctx.passwordHash }),
  );
  users.analyst = analyst;
  const pranRep = await manager.save(
    manager.create(User, { name: 'Pran Marketing', email: 'pran@brandtruth.test', role: UserRole.Customer, trustScore: 1.0, passwordHash: ctx.passwordHash }),
  );
  users.pran = pranRep;

  // Pending: Pran (exists in the catalog, so approval links the existing brand and its products).
  await manager.save(
    manager.create(BrandApplication, {
      applicantId: pranRep.id,
      brandName: 'Pran',
      officialDomain: 'pranfoods.net',
      contactEmail: 'marketing@pranfoods.net',
      tradeLicenceNumber: 'TRAD/DNCC/118204/2021',
      note: 'We want to publish our official MRP for snacks and beverages.',
      ...licence,
    }),
  );
  // Rejected: someone applying for Walton with a licence that does not match.
  await manager.save(
    manager.create(BrandApplication, {
      applicantId: users.tahmid.id,
      brandName: 'Walton',
      officialDomain: 'waltonbd.com',
      contactEmail: 'tahmid@waltonbd.com',
      tradeLicenceNumber: 'TRAD/GAZ/000123/2020',
      ...licence,
      status: ApplicationStatus.Rejected,
      rejectionReason: 'The trade licence belongs to a Walton dealer, not to Walton Hi-Tech Industries.',
      reviewedById: users.admin.id,
      reviewedAt: new Date(now - 5 * DAY_MS),
    }),
  );
  // Invites: one pending (Farhana can accept it), one expired.
  await manager.save([
    manager.create(BrandInvite, { brandId: samsung.id, email: 'farhana@brandtruth.test', token: sha('invite-farhana').slice(0, 48), invitedById: users.brand.id, expiresAt: inviteExpiresAt(new Date(now - 2 * 3600_000)) }),
    manager.create(BrandInvite, { brandId: samsung.id, email: 'old.analyst@samsung.com', token: sha('invite-expired').slice(0, 48), invitedById: users.brand.id, expiresAt: inviteExpiresAt(new Date(now - 5 * DAY_MS)) }),
  ]);
  await manager.save(manager.create(Subscription, { brandId: samsung.id, planId: plans.get('free')!.id, startedAt: approvedAt, currentPeriodEnd: null }));

  // ---------- B2 an official price feed for Samsung's own website ----------
  const samsungStore = await manager.findOneByOrFail(Store, { name: 'Samsung Bangladesh Online' });
  const samsungVariants = variants.filter((v) => v.product.brandId === samsung.id);
  const feed = await manager.save(
    manager.create(PriceFeedUpload, { brandId: samsung.id, uploadedById: users.brand.id, fileName: 'samsung-official-prices-dec.csv', totalRows: 0, importedRows: 0, updatedRows: 0, rejectedRows: 0, report: [] }),
  );
  const report: FeedRowReport[] = [];
  let line = 2;
  for (const variant of samsungVariants) {
    const listing = await manager.findOneBy(Listing, { variantId: variant.id, storeId: samsungStore.id });
    if (!listing || listing.currentPrice === null) continue;
    const price = roundPrice(listing.currentPrice);
    await manager.save(manager.create(OfficialPrice, { brandId: samsung.id, listingId: listing.id, price, uploadId: feed.id }));
    const observedAt = new Date(now - 3 * 3600_000);
    await manager.save(manager.create(PriceObservation, { listingId: listing.id, price, observedAt, verified: true, source: ObservationSource.Brand }));
    await manager.update(Listing, listing.id, { currentPrice: price, lastObservedAt: observedAt, lastVerified: true, lastSource: ObservationSource.Brand });
    report.push({ line: line++, sku: variant.sku!, status: 'imported' });
  }
  report.push({ line: line++, sku: 'SAM-9999-1', status: 'rejected', reason: 'Unknown SKU "SAM-9999-1" (not in your catalog)' });
  report.push({ line: line++, sku: samsungVariants[0].sku!, status: 'rejected', reason: 'Negative price' });
  await manager.update(PriceFeedUpload, feed.id, { report, totalRows: report.length, importedRows: report.length - 2, rejectedRows: 2 });

  // ---------- B3 tracked competitors (3 = Free limit) ----------
  const phones = await manager.findOneByOrFail(Category, { name: 'Mobile Phones' });
  const phoneProducts = await manager.find(Product, { where: { categoryId: phones.id }, relations: { variants: { listings: true } } });
  const avgPrice = (p: Product) => {
    const prices = p.variants.flatMap((v) => v.listings.map((l) => l.currentPrice)).filter((x): x is number => x !== null);
    return prices.reduce((s, x) => s + x, 0) / Math.max(1, prices.length);
  };
  const samsungPhones = phoneProducts.filter((p) => p.brandId === samsung.id).sort((a, b) => a.id - b.id);
  const rivals = phoneProducts.filter((p) => p.brandId !== samsung.id);
  const trackFor = (own: Product, n: number) => [...rivals].sort((a, b) => Math.abs(avgPrice(a) - avgPrice(own)) - Math.abs(avgPrice(b) - avgPrice(own))).slice(0, n);
  const a15 = samsungPhones.find((p) => p.name.endsWith('A15'))!;
  const a05 = samsungPhones.find((p) => p.name.endsWith('A05'))!;
  const [r1, r2] = trackFor(a15, 2);
  const [r3] = trackFor(a05, 1);
  await manager.save([
    manager.create(CompetitorTrack, { brandId: samsung.id, ownProductId: a15.id, competitorProductId: r1.id, source: 'auto' }),
    manager.create(CompetitorTrack, { brandId: samsung.id, ownProductId: a15.id, competitorProductId: r2.id, source: 'manual' }),
    manager.create(CompetitorTrack, { brandId: samsung.id, ownProductId: a05.id, competitorProductId: r3.id, source: 'auto' }),
  ]);

  // ---------- B4 MAP rules and violations ----------
  const daraz = await manager.findOneByOrFail(Store, { name: 'Daraz' });
  const pickaboo = await manager.findOneByOrFail(Store, { name: 'Pickaboo' });
  const ruled = samsungPhones.slice(0, 5).map((p) => samsungVariants.find((v) => v.productId === p.id)!);
  const rules: MapRule[] = [];
  for (const variant of ruled) {
    const listings = await manager.find(Listing, { where: { variantId: variant.id } });
    const prices = listings.map((l) => l.currentPrice).filter((x): x is number => x !== null).sort((a, b) => a - b);
    const median = prices[Math.floor(prices.length / 2)];
    rules.push(await manager.save(manager.create(MapRule, { brandId: samsung.id, variantId: variant.id, minAdvertisedPrice: roundPrice(median * 0.96), msrp: variant.msrp })));
  }
  // Two marketplace sellers advertise A15 and A05 well under MAP today (verified by the community).
  const undercut = async (variantId: number, storeId: number, factor: number) => {
    let listing = await manager.findOneBy(Listing, { variantId, storeId });
    if (!listing) listing = await manager.save(manager.create(Listing, { variantId, storeId }));
    const rule = rules.find((r) => r.variantId === variantId)!;
    const price = roundPrice(rule.minAdvertisedPrice! * factor);
    const observedAt = new Date(now - 20 * 3600_000);
    await manager.save(manager.create(PriceObservation, { listingId: listing.id, price, observedAt, verified: true, source: ObservationSource.Community }));
    await manager.update(Listing, listing.id, { currentPrice: price, lastObservedAt: observedAt, lastVerified: true, lastSource: ObservationSource.Community });
  };
  const a15Variant = samsungVariants.find((v) => v.productId === a15.id)!;
  const a05Variant = samsungVariants.find((v) => v.productId === a05.id)!;
  await undercut(a15Variant.id, daraz.id, 0.9);
  await undercut(a05Variant.id, pickaboo.id, 0.93);
  let violations = 0;
  for (const rule of rules) {
    const listings = await manager.find(Listing, { where: { variantId: rule.variantId, lastVerified: true } });
    for (const listing of listings) {
      if (listing.currentPrice === null || listing.lastSource === 'brand') continue;
      const kind = checkMapRule(listing.currentPrice, rule);
      if (!kind) continue;
      const seenAt = new Date(now - 20 * 3600_000);
      await manager.save(
        manager.create(MapViolation, { brandId: samsung.id, ruleId: rule.id, listingId: listing.id, kind, observedPrice: listing.currentPrice, threshold: kind === 'below_map' ? rule.minAdvertisedPrice! : rule.msrp!, firstSeenAt: seenAt, lastSeenAt: seenAt }),
      );
      violations += 1;
    }
  }
  // History: one acknowledged and one resolved violation from last month.
  const oldListing = await manager.findOneBy(Listing, { variantId: ruled[2].id, storeId: daraz.id });
  if (oldListing) {
    const rule = rules[2];
    await manager.save([
      manager.create(MapViolation, { brandId: samsung.id, ruleId: rule.id, listingId: oldListing.id, kind: 'below_map', observedPrice: roundPrice(rule.minAdvertisedPrice! * 0.94), threshold: rule.minAdvertisedPrice!, status: ViolationStatus.Resolved, firstSeenAt: new Date(now - 30 * DAY_MS), lastSeenAt: new Date(now - 26 * DAY_MS), stillBreaking: false, note: 'Seller corrected the listing after our call.', acknowledgedAt: new Date(now - 29 * DAY_MS), resolvedAt: new Date(now - 25 * DAY_MS) }),
      manager.create(MapViolation, { brandId: samsung.id, ruleId: rule.id, listingId: oldListing.id, kind: 'below_map', observedPrice: roundPrice(rule.minAdvertisedPrice! * 0.97), threshold: rule.minAdvertisedPrice!, status: ViolationStatus.Acknowledged, firstSeenAt: new Date(now - 6 * DAY_MS), lastSeenAt: new Date(now - 4 * DAY_MS), stillBreaking: false, note: 'Asked Daraz seller to update the price.', acknowledgedAt: new Date(now - 5 * DAY_MS) }),
    ]);
  }
  for (const member of [users.brand, analyst]) {
    await manager.save(manager.create(Notification, { userId: member.id, kind: 'brand', title: `${violations} new MAP violations`, body: 'A verified seller price broke your minimum advertised price. Open Price compliance to review.' }));
  }

  // ---------- shoppers (B5 privacy needs many distinct customers) ----------
  const shopperRows = Array.from({ length: 40 }, (_, i) =>
    manager.create(User, { name: `Shopper ${String(i + 1).padStart(2, '0')}`, email: `shopper${String(i + 1).padStart(2, '0')}@brandtruth.test`, role: UserRole.Customer, trustScore: 1.0, passwordHash: ctx.passwordHash }),
  );
  const shoppers = await manager.save(shopperRows, { chunk: 50 });

  // ---------- B7 promotions for Samsung ----------
  const promoListing = await manager.findOneByOrFail(Listing, { variantId: a15Variant.id, storeId: samsungStore.id });
  const promoStart = new Date(now - 24 * DAY_MS);
  const promoEnd = new Date(now - 17 * DAY_MS);
  const before = await manager.find(PriceObservation, { where: { verified: true, listing: { variantId: a15Variant.id } } });
  const window = before.filter((o) => o.observedAt.getTime() < promoStart.getTime() && o.observedAt.getTime() >= promoStart.getTime() - 30 * DAY_MS);
  const high = Math.max(...window.map((o) => o.price));
  const promoPrice = roundPrice(high * 0.9);
  const verdict = new DiscountCheckService().evaluate(high, promoPrice, window.map((o) => ({ price: o.price, date: o.observedAt.toISOString(), channel: 'x', verified: true })), promoStart).verdict;
  await manager.save(manager.create(Promotion, { listingId: promoListing.id, title: 'Samsung Online: Galaxy A15 Eid offer', claimedOriginalPrice: high, promoPrice, startsAt: promoStart, endsAt: promoEnd, brandId: samsung.id, createdById: users.brand.id, precheckVerdict: verdict }));
  for (let d = 0; d < 7; d += 2) {
    await manager.save(manager.create(PriceObservation, { listingId: promoListing.id, price: promoPrice, observedAt: new Date(promoStart.getTime() + d * DAY_MS + 3600_000), verified: true, source: ObservationSource.Brand }));
  }
  const a05Listing = await manager.findOneBy(Listing, { variantId: a05Variant.id, storeId: samsungStore.id });
  if (a05Listing?.currentPrice) {
    await manager.save(manager.create(Promotion, { listingId: a05Listing.id, title: 'Samsung Online: Galaxy A05 year-end deal', claimedOriginalPrice: roundPrice(a05Listing.currentPrice * 1.0), promoPrice: roundPrice(a05Listing.currentPrice * 0.93), startsAt: new Date(now - 2 * DAY_MS), endsAt: new Date(now + 5 * DAY_MS), brandId: samsung.id, createdById: users.brand.id, precheckVerdict: 'Genuine' }));
  }

  // ---------- B5 / B7 / B9 demand events ----------
  const regions = await manager.find(Region);
  const regionWeights = regions.map((r) => (r.name === 'Dhaka' ? 5 : r.name === 'Chattogram' ? 2 : 1));
  const pickRegion = () => {
    let x = random() * regionWeights.reduce((s, w) => s + w, 0);
    for (let i = 0; i < regions.length; i += 1) if ((x -= regionWeights[i]) < 0) return regions[i].id;
    return regions[0].id;
  };
  const products = await manager.find(Product, { relations: { category: true } });
  const categories = await manager.find(Category);
  const firstVariantOf = new Map<number, number>();
  for (const v of variants) if (!firstVariantOf.has(v.productId)) firstVariantOf.set(v.productId, v.id);

  // Weekly average verified price of each Samsung product's first variant (drives the B9 elasticity signal).
  const weeks = 26;
  const from = now - weeks * WEEK_MS;
  const samsungFirst = samsungPhones.concat(products.filter((p) => p.brandId === samsung.id && p.categoryId !== phones.id)).map((p) => firstVariantOf.get(p.id)!);
  const obs = await manager.find(PriceObservation, { where: { verified: true, listing: { variantId: In(samsungFirst) } }, relations: { listing: true } });
  const weeklyPrice = new Map<number, number[]>();
  for (const vId of samsungFirst) {
    const list = obs.filter((o) => o.listing.variantId === vId);
    weeklyPrice.set(
      vId,
      Array.from({ length: weeks }, (_, w) => {
        const inWeek = list.filter((o) => o.observedAt.getTime() >= from + w * WEEK_MS && o.observedAt.getTime() < from + (w + 1) * WEEK_MS).map((o) => o.price);
        return inWeek.length ? inWeek.reduce((s, x) => s + x, 0) / inWeek.length : NaN;
      }),
    );
  }

  const events: Array<Partial<DemandEvent>> = [];
  const push = (type: DemandEventType, w: number, data: { productId?: number; categoryId: number; query?: string }) => {
    const shopper = pick(shoppers);
    events.push({ type, productId: data.productId ?? null, categoryId: data.categoryId, regionId: pickRegion(), query: data.query ?? null, actorKey: actorKey({ userId: shopper.id }), createdAt: new Date(from + w * WEEK_MS + random() * WEEK_MS) });
  };
  for (let w = 0; w < weeks; w += 1) {
    for (const category of categories) {
      const searches = poisson(category.name === 'Mobile Phones' ? 14 : 5);
      for (let i = 0; i < searches; i += 1) push('search', w, { categoryId: category.id, query: category.name });
    }
    for (const product of products) {
      const isSamsung = product.brandId === samsung.id;
      const vId = firstVariantOf.get(product.id)!;
      let views: number;
      if (isSamsung) {
        const prices = weeklyPrice.get(vId)!;
        const valid = prices.filter((p) => !Number.isNaN(p));
        const ref = valid.reduce((s, x) => s + x, 0) / Math.max(1, valid.length);
        const price = Number.isNaN(prices[w]) ? ref : prices[w];
        // Demand falls when the price rises: elasticity about -1.8 (B9), plus mild noise.
        views = Math.round(30 * (price / ref) ** -1.8 * between(0.95, 1.05));
      } else {
        views = poisson(2.2);
      }
      for (let i = 0; i < views; i += 1) push('product_view', w, { productId: product.id, categoryId: product.categoryId });
      const adds = poisson(isSamsung ? 1.2 : 0.35);
      for (let i = 0; i < adds; i += 1) push('watchlist_add', w, { productId: product.id, categoryId: product.categoryId });
      if (random() < (isSamsung ? 0.35 : 0.08)) push('alert_trigger', w, { productId: product.id, categoryId: product.categoryId });
    }
  }
  // B7: the A15 Eid offer brought extra views and watchlist adds while it ran.
  for (let i = 0; i < 26; i += 1) {
    const type: DemandEventType = i % 4 === 0 ? 'watchlist_add' : 'product_view';
    events.push({ type, productId: a15.id, categoryId: a15.categoryId, regionId: pickRegion(), query: null, actorKey: actorKey({ userId: pick(shoppers).id }), createdAt: new Date(promoStart.getTime() + random() * (promoEnd.getTime() - promoStart.getTime())) });
  }
  for (let i = 0; i < events.length; i += 500) await manager.insert(DemandEvent, events.slice(i, i + 500));

  // ---------- B8 reviews and concerns over 6 months ----------
  const samsungProducts = products.filter((p) => p.brandId === samsung.id);
  const texts: Array<[number, string]> = [
    [5, 'Great value for money, battery easily lasts two days.'],
    [4, 'Good phone for the price. Delivery was quick.'],
    [2, 'Too expensive compared to Xiaomi with the same specs.'],
    [1, 'The discount was fake, the price was the same last week.'],
    [3, 'Okay quality but the courier delivered it late.'],
    [5, 'Original product, sealed box, cheaper than the shop.'],
    [2, 'Battery drains fast and the charger heats up.'],
    [4, 'Reliable and smooth, worth the price.'],
    [1, 'Overpriced. Service centre did not reply about warranty.'],
    [4, 'Nice build quality, packaging was perfect.'],
  ];
  const reviewRows: Array<Partial<Review>> = [];
  const used = new Set<string>();
  for (let i = 0; i < 140; i += 1) {
    const shopper = pick(shoppers);
    const product = pick(samsungProducts);
    const key = `${shopper.id}:${product.id}`;
    if (used.has(key)) continue;
    used.add(key);
    const [rating, comment] = pick(texts);
    const at = new Date(now - between(1, 178) * DAY_MS);
    reviewRows.push({ userId: shopper.id, productId: product.id, rating, valueRating: rating, comment, createdAt: at, updatedAt: at });
  }
  // A few reviews inside the promotion window (B7 sentiment during the promotion).
  for (const shopper of shoppers.slice(0, 6)) {
    const key = `${shopper.id}:${a15.id}`;
    if (used.has(key)) continue;
    used.add(key);
    const at = new Date(promoStart.getTime() + between(0.2, 6.5) * DAY_MS);
    reviewRows.push({ userId: shopper.id, productId: a15.id, rating: 5, valueRating: 5, comment: 'Bought it in the Eid offer, great price and fast delivery.', createdAt: at, updatedAt: at });
  }
  for (let i = 0; i < reviewRows.length; i += 200) await manager.insert(Review, reviewRows.slice(i, i + 200));

  const concernTexts = [
    'The advertised price on the website was lower than the invoice. Call me at 01812-456789.',
    'Was price on the poster was never charged anywhere, this discount is misleading.',
    'Battery stopped charging after two weeks, warranty claim pending.',
    'Delivery was late by a week and nobody replied.',
    'Thanks for the quick replacement, good service.',
  ];
  for (let i = 0; i < 18; i += 1) {
    const shopper = shoppers[(i * 7) % shoppers.length];
    const product = pick(samsungProducts);
    const createdAt = new Date(now - between(7, 170) * DAY_MS);
    const message = pick(concernTexts);
    const result = await manager.insert(Concern, {
      userId: shopper.id,
      productId: product.id,
      type: message.includes('discount') ? 'fake discount' : message.includes('price') ? 'misleading price' : 'product issue',
      message,
      status: i % 3 === 0 ? ConcernStatus.Resolved : ConcernStatus.Responded,
      firstBrandReplyAt: new Date(createdAt.getTime() + 2 * DAY_MS),
      resolvedAt: i % 3 === 0 ? new Date(createdAt.getTime() + 4 * DAY_MS) : null,
      createdAt,
      updatedAt: createdAt,
    });
    const concernId = result.identifiers[0].id as number;
    await manager.insert(ConcernMessage, [
      { concernId, authorId: shopper.id, authorLabel: 'Customer', body: message, createdAt },
      { concernId, authorId: users.brand.id, authorLabel: 'Brand Representative', body: 'Thank you for telling us. Our team is looking into it.', createdAt: new Date(createdAt.getTime() + 2 * DAY_MS) },
    ]);
  }

  // ---------- B6 anonymized order history (Galaxy A05 is the gateway product) ----------
  const upload = await manager.save(manager.create(OrderUpload, { brandId: samsung.id, uploadedById: users.brand.id, fileName: 'samsung-online-orders-h2.csv', acceptedRows: 0, rejectedRows: 2, report: [{ line: 14, reason: 'customer_id must be a SHA-256 hash (64 hex characters), never a raw id, email or phone' }, { line: 88, reason: 'Unknown SKU "SAM-0000-9" (not in your catalog)' }] }));
  const byName = (suffix: string) => samsungProducts.find((p) => p.name.endsWith(suffix));
  const entry: Array<[Product | undefined, number, number]> = [
    // [first product, share of new customers, chance they come back within 90 days]
    [a05, 0.3, 0.62],
    [a15, 0.22, 0.4],
    [byName('Galaxy Fit3'), 0.14, 0.55],
    [byName('Galaxy Buds FE'), 0.1, 0.35],
    [byName('A35 5G'), 0.08, 0.25],
    [byName('S24 FE'), 0.06, 0.12],
    [byName('Galaxy Watch6 40mm'), 0.05, 0.3],
    [byName('980 1TB NVMe SSD'), 0.05, 0.2],
  ];
  const upgradeFrom = new Map<number | undefined, Array<Product | undefined>>([
    [a05?.id, [byName('Galaxy Buds FE'), byName('Galaxy Fit3'), a15, byName('A35 5G')]],
    [a15?.id, [byName('Galaxy Buds FE'), byName('A35 5G')]],
    [byName('Galaxy Fit3')?.id, [byName('Galaxy Watch6 40mm'), a05]],
    [byName('Galaxy Buds FE')?.id, [byName('Galaxy Fit3')]],
  ]);
  const priceOf = (p: Product, at: number) => {
    const series = weeklyPrice.get(firstVariantOf.get(p.id)!);
    const w = Math.min(weeks - 1, Math.max(0, Math.floor((at - from) / WEEK_MS)));
    const value = series?.[w];
    const fallback = variants.find((v) => v.id === firstVariantOf.get(p.id))?.msrp ?? 10000;
    return Math.round((value && !Number.isNaN(value) ? value : fallback) * between(0.98, 1.02));
  };
  // Each week, new customers arrive per entry product; fewer when that week's price is higher
  // (elasticity about -1.8), so the B9 simulator can also learn from these uploaded sales.
  const elastic = (p: Product, w: number) => {
    const series = weeklyPrice.get(firstVariantOf.get(p.id)!) ?? [];
    const valid = series.filter((x) => !Number.isNaN(x));
    const ref = valid.reduce((sum, x) => sum + x, 0) / Math.max(1, valid.length);
    const price = series[w];
    return price && !Number.isNaN(price) && ref ? (price / ref) ** -1.8 : 1;
  };
  const orders: Array<Partial<OrderRecord>> = [];
  let customerNo = 0;
  for (let w = 1; w < weeks; w += 1) {
    for (const [firstProduct, share, comeBack] of entry) {
      if (!firstProduct) continue;
      const arrivals = Math.round(((1000 * share) / (weeks - 1)) * elastic(firstProduct, w) * between(0.96, 1.04));
      for (let i = 0; i < arrivals; i += 1) {
        const customer = storageHash(sha(`samsung-customer-${customerNo++}`));
        const firstAt = Math.min(now - DAY_MS, from + w * WEEK_MS + random() * WEEK_MS);
        orders.push({ uploadId: upload.id, brandId: samsung.id, customerHash: customer, productId: firstProduct.id, orderDate: new Date(firstAt), amount: priceOf(firstProduct, firstAt), quantity: 1 });
        if (random() < comeBack) {
          const next = pick((upgradeFrom.get(firstProduct.id) ?? [byName('Galaxy Buds FE')]).filter((p): p is Product => Boolean(p)));
          const at = Math.min(now - DAY_MS, firstAt + between(5, 80) * DAY_MS);
          orders.push({ uploadId: upload.id, brandId: samsung.id, customerHash: customer, productId: next.id, orderDate: new Date(at), amount: priceOf(next, at), quantity: 1 });
        }
      }
    }
  }
  for (let i = 0; i < orders.length; i += 300) await manager.insert(OrderRecord, orders.slice(i, i + 300));
  await manager.update(OrderUpload, upload.id, { acceptedRows: orders.length });

  console.log(
    `Brand features: Samsung verified (Free plan), 1 analyst, 1 pending + 1 rejected application, ${violations} MAP violations, ${events.length} demand events, ${reviewRows.length} brand reviews, 18 concerns, ${orders.length} anonymized orders.`,
  );
}
