/**
 * Seed script: wipes the database and fills it with demo data.
 *
 *   npm run seed
 *
 * Creates ~200 products, their variants and store listings, about six months
 * of price history per listing, demo users for every role, reviews, alerts,
 * concerns and a few price submissions waiting for community votes.
 * Uses a fixed random seed, so every run produces the same data.
 */
import '../../config/load-env.js';
import bcrypt from 'bcryptjs';
import { mkdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { DataSource, type EntityManager } from 'typeorm';
import { median, summarizeVotes } from '../../common/community-rules.js';
import { ruleBasedSentiment } from '../../common/sentiment-rules.js';
import { businessRules } from '../../common/rules.config.js';
import {
  Basket,
  BasketItem,
  Brand,
  Category,
  Channel,
  Concern,
  ConcernMessage,
  ConcernStatus,
  Evidence,
  FlagKind,
  FlagStatus,
  Listing,
  ModerationFlag,
  ObservationSource,
  PriceObservation,
  PriceSubmission,
  Product,
  ProductVariant,
  Promotion,
  Region,
  Review,
  ReviewReport,
  Store,
  SubmissionStatus,
  TrustScoreEvent,
  Unit,
  User,
  UserRole,
  VerificationVote,
  VoteDecision,
  WatchlistAlert,
} from '../../entities/index.js';
import { buildDataSourceOptions, isMysql } from '../database.config.js';
import { seedBrandFeatures } from './brand-seed.js';
import { seedPlatformFeatures } from './platform-seed.js';
import { categories, channels, regions, stores as storeSeeds, units, type StoreGroup } from './catalog-data.js';

const DAY_MS = 24 * 60 * 60 * 1000;
const HISTORY_DAYS = 182; // about six months
const DEMO_PASSWORD = 'BrandTruth@123'; // demo accounts only – printed at the end

// ---------- deterministic random numbers (mulberry32) ----------
let randomState = 470;
function random(): number {
  randomState = (randomState + 0x6d2b79f5) | 0;
  let t = Math.imul(randomState ^ (randomState >>> 15), 1 | randomState);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const between = (min: number, max: number) => min + random() * (max - min);
const pick = <T>(items: T[]): T => items[Math.floor(random() * items.length)];
function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
const slugify = (text: string) => text.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
const roundPrice = (price: number) => (price >= 1000 ? Math.round(price / 10) * 10 - 1 : Math.max(1, Math.round(price)));

async function main() {
  if (isMysql()) await ensureMysqlDatabase();

  const dataSource = new DataSource({ ...buildDataSourceOptions(), synchronize: false, logging: false });
  await dataSource.initialize();
  console.log(`Connected to ${dataSource.options.type}. Dropping and recreating all tables...`);
  await dataSource.synchronize(true); // true = drop everything first

  let demoPasswordHash = '';
  await dataSource.transaction(async (manager) => {
    const { users, passwordHash } = await seedUsers(manager);
    demoPasswordHash = passwordHash;
    const catalog = await seedCatalog(manager);
    await seedHistory(manager, catalog);
    // The brand account represents Samsung (C7 brand scoping).
    const samsung = await manager.findOneByOrFail(Brand, { name: 'Samsung' });
    await manager.update(User, users.brand.id, { brandId: samsung.id });
    await seedReviewsAlertsConcerns(manager, users, catalog.products);
    await seedSubmissions(manager, users, catalog);
    await seedPromotions(manager, catalog);
    await seedBrandFeatures(manager, { users, passwordHash, storeSeeds }); // B1–B10
    await labelReviewSentiment(manager);
  });
  // P1–P9: runs through the real services, after the base data is committed.
  await seedPlatformFeatures(dataSource, demoPasswordHash);

  const counts = {
    products: await dataSource.getRepository(Product).count(),
    variants: await dataSource.getRepository(ProductVariant).count(),
    listings: await dataSource.getRepository(Listing).count(),
    priceObservations: await dataSource.getRepository(PriceObservation).count(),
    users: await dataSource.getRepository(User).count(),
    pendingSubmissions: await dataSource.getRepository(PriceSubmission).countBy({ status: SubmissionStatus.Pending }),
  };
  await dataSource.destroy();

  console.log('Seed complete:', counts);
  console.log(`\nDemo accounts (password for all: ${DEMO_PASSWORD})`);
  for (const account of demoAccounts) console.log(`  ${account.role.padEnd(13)} ${account.email}  (trust ${account.trust})`);
  console.log(`  ${'brand_analyst'.padEnd(13)} analyst@brandtruth.test  (Samsung team, read-only)`);
  console.log(`  ${'customer'.padEnd(13)} pran@brandtruth.test  (Pran brand application waiting for the admin)`);
  console.log(`  ${'customer'.padEnd(13)} rafi@, kamal@, jamal@brandtruth.test  (P3: burst and mutual-confirmation flags)`);
}

// ---------- users ----------

const demoAccounts = [
  { name: 'Admin', email: 'admin@brandtruth.test', role: UserRole.Admin, trust: 3.0 },
  { name: 'Moderator Mitu', email: 'moderator@brandtruth.test', role: UserRole.Moderator, trust: 2.5 },
  { name: 'Samsung BD Rep', email: 'brand@brandtruth.test', role: UserRole.BrandAdmin, trust: 1.0 },
  // B1: Samsung's Brand Analyst (read-only) and a customer whose Pran application waits for the admin
  // are created in brand-seed.ts: analyst@brandtruth.test and pran@brandtruth.test.
  { name: 'Nabila Rahman', email: 'nabila@brandtruth.test', role: UserRole.Customer, trust: 1.0 },
  { name: 'Rahim Uddin', email: 'rahim@brandtruth.test', role: UserRole.Customer, trust: 1.4 },
  { name: 'Tahmid Hasan', email: 'tahmid@brandtruth.test', role: UserRole.Customer, trust: 1.8 },
  { name: 'Sadia Islam', email: 'sadia@brandtruth.test', role: UserRole.Customer, trust: 0.6 },
  { name: 'Farhana Akter', email: 'farhana@brandtruth.test', role: UserRole.Customer, trust: 2.2 },
];

type SeededUsers = Record<string, User>;

async function seedUsers(manager: EntityManager): Promise<{ users: SeededUsers; passwordHash: string }> {
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
  const result: SeededUsers = {};
  for (const account of demoAccounts) {
    const user = await manager.save(
      manager.create(User, { name: account.name, email: account.email, role: account.role, trustScore: account.trust, passwordHash }),
    );
    result[account.email.split('@')[0]] = user;
  }
  return { users: result, passwordHash };
}

// ---------- catalog ----------

interface SeededVariant {
  variant: ProductVariant;
  product: Product;
  basePrice: number;
  group: StoreGroup;
  trend: number;
}

interface SeededCatalog {
  products: Product[];
  variants: SeededVariant[];
  listings: Array<{ listing: Listing; seeded: SeededVariant; store: Store; priceLevel: number }>;
  stores: Store[];
}

async function seedCatalog(manager: EntityManager): Promise<SeededCatalog> {
  const unitByCode = new Map<string, Unit>();
  for (const unit of units) unitByCode.set(unit.code, await manager.save(manager.create(Unit, unit)));

  const regionByName = new Map<string, Region>();
  for (const name of regions) regionByName.set(name, await manager.save(manager.create(Region, { name })));

  const channelByName = new Map<string, Channel>();
  for (const channel of channels) channelByName.set(channel.name, await manager.save(manager.create(Channel, channel)));

  const stores: Store[] = [];
  const storeInfo = new Map<number, (typeof storeSeeds)[number]>();
  for (const seed of storeSeeds) {
    const store = await manager.save(
      manager.create(Store, {
        name: seed.name,
        channelId: channelByName.get(seed.channel)!.id,
        regionId: regionByName.get(seed.region)!.id,
        deliveryFee: seed.deliveryFee,
      }),
    );
    stores.push(store);
    storeInfo.set(store.id, seed);
  }

  const brandByName = new Map<string, Brand>();
  const products: Product[] = [];
  const variants: SeededVariant[] = [];

  for (const categorySeed of categories) {
    const category = await manager.save(manager.create(Category, { name: categorySeed.name }));
    for (const [brandName, productName, basePrice] of categorySeed.products) {
      let brand = brandByName.get(brandName);
      if (!brand) {
        brand = await manager.save(manager.create(Brand, { name: brandName }));
        brandByName.set(brandName, brand);
      }
      const fullName = `${brandName} ${productName}`;
      const product = await manager.save(
        manager.create(Product, {
          slug: slugify(fullName),
          name: fullName,
          description: `${fullName} – ${categorySeed.name.toLowerCase()}.`,
          brandId: brand.id,
          categoryId: category.id,
        }),
      );
      product.brand = brand;
      products.push(product);

      // Only about two thirds of products get the second (bigger) variant.
      const templates = categorySeed.variants.filter((_, index) => index === 0 || random() < 0.65);
      for (const template of templates) {
        const variant = await manager.save(
          manager.create(ProductVariant, {
            productId: product.id,
            label: template.label,
            quantity: template.quantity,
            unitId: unitByCode.get(template.unit)!.id,
          }),
        );
        variants.push({ variant, product, basePrice: basePrice * template.factor, group: categorySeed.group, trend: categorySeed.trendPer6Months });
      }
    }
  }

  // Listings: every variant is sold in 2–4 ordinary stores of its group, plus its brand's own website.
  const listings: SeededCatalog['listings'] = [];
  const listingRows: Array<{ seeded: SeededVariant; store: Store; priceLevel: number }> = [];
  for (const seeded of variants) {
    const ordinary = stores.filter((s) => storeInfo.get(s.id)!.group === seeded.group && !storeInfo.get(s.id)!.brand);
    const chosen = shuffle(ordinary).slice(0, 2 + Math.floor(random() * 3));
    const brandStore = stores.find((s) => storeInfo.get(s.id)!.brand === seeded.product.brand.name);
    if (brandStore) chosen.push(brandStore);
    for (const store of chosen) {
      listingRows.push({ seeded, store, priceLevel: storeInfo.get(store.id)!.priceLevel * between(0.98, 1.03) });
    }
  }
  for (let i = 0; i < listingRows.length; i += 200) {
    const chunk = listingRows.slice(i, i + 200);
    const saved = await manager.save(chunk.map((row) => manager.create(Listing, { variantId: row.seeded.variant.id, storeId: row.store.id })));
    saved.forEach((listing, index) => listings.push({ listing, ...chunk[index] }));
  }

  console.log(`Catalog: ${products.length} products, ${variants.length} variants, ${listings.length} listings, ${stores.length} stores.`);
  return { products, variants, listings, stores };
}

// ---------- price history ----------

/** Recent verified prices per variant, remembered for realistic demo submissions. */
const recentVerifiedByVariant = new Map<number, number[]>();

async function seedHistory(manager: EntityManager, catalog: SeededCatalog) {
  const now = Date.now();
  const rows: Array<Partial<PriceObservation>> = [];

  for (const { listing, seeded, priceLevel } of catalog.listings) {
    let lastPrice = 0;
    let lastDate = new Date(0);
    let lastVerified = false;
    const step = seeded.group === 'electronics' ? 5 : 4; // days between observations
    for (let daysAgo = HISTORY_DAYS - Math.floor(random() * step); daysAgo >= 0; daysAgo -= step) {
      const progress = 1 - daysAgo / HISTORY_DAYS; // 0 = six months ago, 1 = today
      const trend = 1 + seeded.trend * progress;
      const noise = between(-0.015, 0.015);
      const promo = random() < 0.06 ? between(0.85, 0.93) : 1; // occasional sale
      const price = roundPrice(seeded.basePrice * priceLevel * trend * (1 + noise) * promo);
      const observedAt = new Date(now - daysAgo * DAY_MS - Math.floor(between(1, 10)) * 60 * 60 * 1000);
      const verified = random() < 0.9;
      rows.push({ listingId: listing.id, price, observedAt, verified, source: ObservationSource.Seed });

      if (verified && daysAgo <= businessRules.medianWindowDays) {
        const list = recentVerifiedByVariant.get(seeded.variant.id) ?? [];
        list.push(price);
        recentVerifiedByVariant.set(seeded.variant.id, list);
      }
      lastPrice = price;
      lastDate = observedAt;
      lastVerified = verified;
    }
    listing.currentPrice = lastPrice;
    listing.lastObservedAt = lastDate;
    listing.lastVerified = lastVerified;
  }

  for (let i = 0; i < rows.length; i += 500) {
    await manager.insert(PriceObservation, rows.slice(i, i + 500));
  }
  await manager.save(catalog.listings.map((l) => l.listing), { chunk: 200 });
  console.log(`Price history: ${rows.length} observations over ${HISTORY_DAYS} days.`);
}

// ---------- reviews, watchlist, concerns ----------

const reviewComments = [
  [5, 'Great value for the price, exactly as described.'],
  [4, 'Good quality. Delivery took one extra day.'],
  [4, 'Works well, cheaper here than at my local shop.'],
  [3, 'Okay product, but the price went up last month.'],
  [5, 'Bought it during a sale, very happy.'],
  [2, 'The "discount" was not real, the price was the same last week.'],
  [4, 'Reliable, I buy this every month.'],
] as const;

async function seedReviewsAlertsConcerns(manager: EntityManager, users: SeededUsers, products: Product[]) {
  const customers = [users.nabila, users.rahim, users.tahmid, users.sadia, users.farhana];
  const reviews: Review[] = [];
  for (const product of products.slice(0, 90)) {
    for (const user of shuffle(customers).slice(0, 1 + Math.floor(random() * 3))) {
      const [rating, comment] = pick([...reviewComments]);
      reviews.push(manager.create(Review, { userId: user.id, productId: product.id, rating, valueRating: Math.max(1, rating - (random() < 0.3 ? 1 : 0)), comment }));
    }
  }
  await manager.save(reviews, { chunk: 200 });

  // One review report waiting for a moderator (C8).
  const reported = reviews.find((r) => r.userId !== users.tahmid.id)!;
  await manager.save(manager.create(ReviewReport, { reviewId: reported.id, reporterId: users.tahmid.id, reason: 'Looks like spam, not about the product.' }));

  // ---- C6 watchlist: two target-price alerts and one percentage-drop alert ----
  const lowestVerified = async (productId: number) => {
    const listings = await manager.find(Listing, { where: { lastVerified: true, variant: { productId } }, relations: { variant: true } });
    const prices = listings.map((l) => l.currentPrice).filter((p): p is number => p !== null);
    return prices.length ? Math.min(...prices) : null;
  };
  const roundDown = (price: number, factor: number) => Math.round((price * factor) / 100) * 100;
  const p0 = (await lowestVerified(products[0].id)) ?? 14000;
  const p1 = (await lowestVerified(products[1].id)) ?? 22000;
  const p5 = (await lowestVerified(products[5].id)) ?? 33000;
  await manager.save([
    // 5 % below today's price: armed, waiting for a drop
    manager.create(WatchlistAlert, { userId: users.nabila.id, productId: products[1].id, targetPrice: roundDown(p1, 0.95), baselinePrice: p1 }),
    // above today's price: fires on the first cron run (demo of a triggered alert + notification)
    manager.create(WatchlistAlert, { userId: users.nabila.id, productId: products[5].id, targetPrice: roundDown(p5, 1.05), baselinePrice: p5 }),
    manager.create(WatchlistAlert, { userId: users.rahim.id, productId: products[0].id, percentageDrop: 10, baselinePrice: p0 }),
  ]);

  // ---- C7 concerns (products[0..6] are Samsung phones, so the Samsung brand account sees them) ----
  const daysAgo = (days: number) => new Date(Date.now() - days * DAY_MS);
  const responded = await manager.save(
    manager.create(Concern, {
      userId: users.nabila.id,
      productId: products[5].id,
      type: 'misleading price',
      message: 'The website price was lower than what the shop charged me at checkout.',
      status: ConcernStatus.Responded,
      firstBrandReplyAt: daysAgo(1),
    }),
  );
  await manager.save([
    manager.create(ConcernMessage, { concernId: responded.id, authorId: users.nabila.id, authorLabel: 'Customer', body: responded.message }),
    manager.create(ConcernMessage, { concernId: responded.id, authorId: users.brand.id, authorLabel: 'Brand Representative', body: 'Thank you. We are checking the invoice with the retailer.' }),
  ]);
  // Open for 6 days with no brand reply: the hourly escalation job (or "Run escalation now") escalates it.
  const overdue = await manager.save(
    manager.create(Concern, { userId: users.rahim.id, productId: products[2].id, type: 'fake discount', message: 'The poster said "was 34,999" but I never saw it above 30,000. Call me on 01712-345678.' }),
  );
  await manager.update(Concern, overdue.id, { createdAt: daysAgo(6) });
  await manager.save(manager.create(ConcernMessage, { concernId: overdue.id, authorId: users.rahim.id, authorLabel: 'Customer', body: overdue.message }));
  // A fresh concern about a non-Samsung product: the Samsung account must NOT see it.
  const other = await manager.save(
    manager.create(Concern, { userId: users.sadia.id, productId: products[120].id, type: 'fake discount', message: 'The "was" price on the poster was never charged anywhere.' }),
  );
  await manager.save(manager.create(ConcernMessage, { concernId: other.id, authorId: users.sadia.id, authorLabel: 'Customer', body: other.message }));

  // ---- C9 a saved basket for Nabila: three grocery variants ----
  const groceryVariants = await manager.find(ProductVariant, { relations: { listings: true }, order: { id: 'DESC' }, take: 30 });
  const basketVariants = groceryVariants.filter((v) => v.listings.length >= 3).slice(0, 3);
  await manager.save(
    manager.create(Basket, {
      userId: users.nabila.id,
      name: 'Baby care shop',
      items: basketVariants.map((v, index) => manager.create(BasketItem, { variantId: v.id, quantity: index + 1 })),
    }),
  );
}

// ---------- C4/C5 demo submissions ----------

async function seedSubmissions(manager: EntityManager, users: SeededUsers, catalog: SeededCatalog) {
  const evidenceDir = resolve(process.env.EVIDENCE_DIR ?? join('uploads', 'evidence'));
  await mkdir(evidenceDir, { recursive: true });
  // A tiny valid PNG used as placeholder proof for seeded submissions.
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
  await writeFile(join(evidenceDir, 'seed-receipt.png'), png);

  const now = Date.now();
  // Pick listings spread over the catalog that have recent verified data.
  const candidates = catalog.listings.filter((l) => (recentVerifiedByVariant.get(l.seeded.variant.id)?.length ?? 0) >= 3);
  const at = (index: number) => candidates[(index * 37) % candidates.length];

  type Plan = {
    submitter: User;
    index: number;
    priceFactor: number;
    hoursAgo: number;
    status: SubmissionStatus;
    votes?: Array<[User, VoteDecision]>;
  };
  const plans: Plan[] = [
    // Pending – waiting for votes (log in as farhana, trust 2.2, and confirm #1 to see it verify)
    { submitter: users.nabila, index: 1, priceFactor: 0.97, hoursAgo: 5, status: SubmissionStatus.Pending, votes: [[users.rahim, VoteDecision.Confirm]] },
    { submitter: users.rahim, index: 2, priceFactor: 1.01, hoursAgo: 9, status: SubmissionStatus.Pending, votes: [[users.tahmid, VoteDecision.Confirm]] },
    { submitter: users.tahmid, index: 3, priceFactor: 0.95, hoursAgo: 20, status: SubmissionStatus.Pending },
    { submitter: users.sadia, index: 4, priceFactor: 1.3, hoursAgo: 30, status: SubmissionStatus.Pending, votes: [[users.nabila, VoteDecision.Dispute]] },
    { submitter: users.farhana, index: 5, priceFactor: 0.99, hoursAgo: 40, status: SubmissionStatus.Pending },
    { submitter: users.nabila, index: 6, priceFactor: 1.02, hoursAgo: 50, status: SubmissionStatus.Pending, votes: [[users.sadia, VoteDecision.Confirm]] },
    // Auto-flagged: 70 % below the verified median -> moderation queue
    { submitter: users.sadia, index: 7, priceFactor: 0.3, hoursAgo: 12, status: SubmissionStatus.UnderReview },
    // History: one verified, one rejected
    { submitter: users.tahmid, index: 8, priceFactor: 0.98, hoursAgo: 80, status: SubmissionStatus.Verified, votes: [[users.farhana, VoteDecision.Confirm], [users.rahim, VoteDecision.Confirm]] },
    { submitter: users.sadia, index: 9, priceFactor: 1.5, hoursAgo: 100, status: SubmissionStatus.Rejected, votes: [[users.tahmid, VoteDecision.Dispute], [users.farhana, VoteDecision.Dispute]] },
  ];

  for (const plan of plans) {
    const target = at(plan.index);
    const referenceMedian = median(recentVerifiedByVariant.get(target.seeded.variant.id)!)!;
    const price = roundPrice(referenceMedian * plan.priceFactor);
    const votes = (plan.votes ?? []).map(([voter, decision]) => ({ voter, decision, weight: voter.trustScore }));
    const summary = summarizeVotes(votes);
    const observedAt = new Date(now - plan.hoursAgo * 60 * 60 * 1000);
    const flagged = plan.status === SubmissionStatus.UnderReview;

    const submission = await manager.save(
      manager.create(PriceSubmission, {
        userId: plan.submitter.id,
        listingId: target.listing.id,
        price,
        observedAt,
        status: plan.status,
        referenceMedian,
        deviation: Math.abs(price - referenceMedian) / referenceMedian,
        flagReason: flagged ? `Price is ${Math.round((1 - plan.priceFactor) * 100)}% away from the verified median of ৳${referenceMedian} (limit 60%).` : null,
        confirmScore: summary.confirmScore,
        disputeCount: summary.disputeCount,
        decidedAt: plan.status === SubmissionStatus.Verified || plan.status === SubmissionStatus.Rejected ? new Date(observedAt.getTime() + 6 * 3600_000) : null,
        note: 'Seen on the shelf label.',
      }),
    );
    await manager.save(
      manager.create(Evidence, { submissionId: submission.id, kind: 'receipt', originalName: 'receipt.png', storedName: 'seed-receipt.png', mimeType: 'image/png', sizeBytes: png.length }),
    );
    for (const vote of votes) {
      await manager.save(manager.create(VerificationVote, { submissionId: submission.id, voterId: vote.voter.id, decision: vote.decision, weight: vote.weight }));
    }

    if (flagged) {
      await manager.save(manager.create(ModerationFlag, { submissionId: submission.id, kind: FlagKind.PriceOutlier, severity: 2, subjectUserId: plan.submitter.id, reason: submission.flagReason!, status: FlagStatus.Open, details: { deviation: submission.deviation, referenceMedian } }));
    }
    if (plan.status === SubmissionStatus.Verified) {
      await manager.save(
        manager.create(PriceObservation, { listingId: target.listing.id, price, observedAt, verified: true, source: ObservationSource.Community, submissionId: submission.id }),
      );
      await manager.save(manager.create(TrustScoreEvent, { userId: plan.submitter.id, delta: 0.2, scoreAfter: plan.submitter.trustScore, reason: `Submission #${submission.id} verified`, submissionId: submission.id }));
    }
    if (plan.status === SubmissionStatus.Rejected) {
      await manager.save(manager.create(ModerationFlag, { submissionId: submission.id, reason: 'Disputed by 2 community members.', status: FlagStatus.Resolved, kind: FlagKind.Dispute, subjectUserId: plan.submitter.id, resolution: 'rejected', resolvedById: users.moderator.id, resolvedAt: new Date() }));
      await manager.save(manager.create(TrustScoreEvent, { userId: plan.submitter.id, delta: -0.3, scoreAfter: plan.submitter.trustScore, reason: `Submission #${submission.id} rejected`, submissionId: submission.id }));
    }
  }
  console.log(`Submissions: ${plans.length} demo submissions (6 pending, 1 in moderation, 1 verified, 1 rejected).`);
}

// ---------- C3 promotions ----------

/**
 * Ten running "Was X, Now Y" promotions plus two that already ended.
 * Even ones are honest (was ≈ the real 30-day high), odd ones are inflated (was = 125 % of it),
 * so the checker shows both verdicts.
 */
async function seedPromotions(manager: EntityManager, catalog: SeededCatalog) {
  const now = Date.now();
  const candidates = catalog.listings.filter((l) => (recentVerifiedByVariant.get(l.seeded.variant.id)?.length ?? 0) >= 8);
  const promotions: Promotion[] = [];
  for (let i = 0; i < 12; i += 1) {
    const target = candidates[(i * 53 + 11) % candidates.length];
    const prices = [...recentVerifiedByVariant.get(target.seeded.variant.id)!].sort((a, b) => a - b);
    const typicalHigh = prices[Math.floor(prices.length * 0.8)]; // a high price that really was charged
    const inflated = i % 2 === 1;
    const claimedOriginalPrice = roundPrice(inflated ? typicalHigh * 1.25 : typicalHigh * 0.98);
    const promoPrice = roundPrice(prices[0] * 0.95);
    const ended = i >= 10;
    promotions.push(
      manager.create(Promotion, {
        listingId: target.listing.id,
        title: `${target.store.name}: ${target.seeded.product.name} ${inflated ? 'mega sale' : 'weekly offer'}`,
        claimedOriginalPrice,
        promoPrice,
        startsAt: new Date(now - (ended ? 20 : 1) * DAY_MS),
        endsAt: new Date(now + (ended ? -10 : 7) * DAY_MS),
      }),
    );
  }
  await manager.save(promotions);
  console.log(`Promotions: ${promotions.length} (10 running, 2 ended).`);
}

// ---------- C8 review sentiment ----------

/** Labels every seeded review with the Python model if it is running, otherwise with the keyword fallback. */
type SentimentLabel = { label: 'positive' | 'neutral' | 'negative'; confidence: number | null };

/**
 * Labels texts with the Python model, 200 at a time (the service's batch limit).
 * Returns null when the service is not running or answers unexpectedly, so the caller uses the rules.
 */
async function mlLabels(texts: string[]): Promise<SentimentLabel[] | null> {
  const labels: SentimentLabel[] = [];
  try {
    for (let i = 0; i < texts.length; i += 200) {
      const batch = texts.slice(i, i + 200);
      const res = await fetch(`${process.env.PYTHON_SERVICE_URL ?? 'http://127.0.0.1:5001'}/api/sentiment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ texts: batch }),
        signal: AbortSignal.timeout(3000),
      });
      const results = ((await res.json()) as { results?: SentimentLabel[] }).results;
      if (!res.ok || !results || results.length !== batch.length) return null;
      labels.push(...results);
    }
    return labels;
  } catch {
    return null; // Python service not running: use the rules
  }
}

async function labelReviewSentiment(manager: EntityManager) {
  const reviews = await manager.find(Review);
  const ml = await mlLabels(reviews.map((r) => r.comment));
  reviews.forEach((review, index) => {
    review.sentiment = ml ? ml[index].label : ruleBasedSentiment(review.comment);
    review.sentimentConfidence = ml ? ml[index].confidence : null;
    review.sentimentSource = ml ? 'ml' : 'rules';
  });
  await manager.save(reviews, { chunk: 200 });

  // B8: concerns get a label too (same model / fallback).
  const concerns = await manager.find(Concern);
  const concernLabels = ml ? await mlLabels(concerns.map((c) => c.message)) : null;
  concerns.forEach((concern, index) => {
    concern.sentiment = concernLabels ? concernLabels[index].label : ruleBasedSentiment(concern.message);
    concern.sentimentSource = concernLabels ? 'ml' : 'rules';
  });
  await manager.save(concerns, { chunk: 200 });
  console.log(`Review sentiment: ${reviews.length} reviews and ${concerns.length} concerns labelled by ${ml ? 'the Python ML model' : 'keyword rules (start the Python service first for ML labels)'}.`);
}

// ---------- MySQL helper ----------

/** Creates the MySQL database if it does not exist yet, so `npm run seed` works on a fresh server. */
async function ensureMysqlDatabase() {
  const mysql = await import('mysql2/promise');
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST ?? '127.0.0.1',
    port: Number(process.env.DB_PORT ?? 3306),
    user: process.env.DB_USER ?? 'root',
    password: process.env.DB_PASSWORD ?? '',
  });
  const name = (process.env.DB_NAME ?? 'brandtruth').replace(/[^A-Za-z0-9_]/g, '');
  await connection.query(`CREATE DATABASE IF NOT EXISTS \`${name}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
  await connection.end();
}

main().catch((error) => {
  console.error('Seed failed:', error);
  process.exit(1);
});
