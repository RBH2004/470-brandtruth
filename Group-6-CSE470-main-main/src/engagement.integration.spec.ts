/**
 * Integration tests for C6, C7, C8 and C9 services against a real (in-memory SQLite)
 * database, so the repository queries, unique indexes and role rules are covered too.
 */
import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { SessionUser } from './auth/session-user.js';
import { BasketService } from './basket/basket.service.js';
import { BasketOptimizerService } from './common/basket.service.js';
import { WatchlistService } from './common/watchlist.service.js';
import { ConcernService } from './concern/concern.service.js';
import {
  allEntities,
  Basket,
  Brand,
  Category,
  Channel,
  Concern,
  ConcernMessage,
  ConcernStatus,
  Listing,
  Notification,
  Product,
  ProductVariant,
  Region,
  Review,
  ReviewReport,
  Store,
  Unit,
  User,
  UserRole,
  WatchlistAlert,
} from './entities/index.js';
import { MailService } from './notification/mail.service.js';
import { NotificationService } from './notification/notification.service.js';
import { ReviewService } from './review/review.service.js';
import { SentimentClient } from './review/sentiment.client.js';
import { WatchlistAlertService } from './watchlist/watchlist-alert.service.js';

const DAY_MS = 86_400_000;
let db: DataSource;
let customer: SessionUser;
let otherCustomer: SessionUser;
let samsungRep: SessionUser;
let moderator: SessionUser;
let samsungPhone: Product;
let waltonTv: Product;
let listingA: Listing;
let variantId: number;
let notifications: NotificationService;

const asSession = (u: User): SessionUser => ({ id: u.id, name: u.name, email: u.email, role: u.role });

beforeAll(async () => {
  db = new DataSource({ type: 'better-sqlite3', database: ':memory:', entities: allEntities, synchronize: true });
  await db.initialize();
  const m = db.manager;
  const samsung = await m.save(m.create(Brand, { name: 'Samsung' }));
  const walton = await m.save(m.create(Brand, { name: 'Walton' }));
  const phones = await m.save(m.create(Category, { name: 'Phones' }));
  const pcs = await m.save(m.create(Unit, { code: 'pcs', name: 'piece', dimension: 'count', toBase: 1 }));
  const dhaka = await m.save(m.create(Region, { name: 'Dhaka' }));
  const online = await m.save(m.create(Channel, { name: 'online marketplace', kind: 'online' }));
  const storeA = await m.save(m.create(Store, { name: 'A', channelId: online.id, regionId: dhaka.id, deliveryFee: 60 }));
  const storeB = await m.save(m.create(Store, { name: 'B', channelId: online.id, regionId: dhaka.id, deliveryFee: 0 }));
  samsungPhone = await m.save(m.create(Product, { slug: 'galaxy', name: 'Galaxy', brandId: samsung.id, categoryId: phones.id }));
  waltonTv = await m.save(m.create(Product, { slug: 'walton-tv', name: 'Walton TV', brandId: walton.id, categoryId: phones.id }));
  const variant = await m.save(m.create(ProductVariant, { productId: samsungPhone.id, label: 'Std', quantity: 1, unitId: pcs.id }));
  variantId = variant.id;
  listingA = await m.save(m.create(Listing, { variantId: variant.id, storeId: storeA.id, currentPrice: 1000, lastVerified: true, lastObservedAt: new Date() }));
  await m.save(m.create(Listing, { variantId: variant.id, storeId: storeB.id, currentPrice: 1100, lastVerified: true, lastObservedAt: new Date() }));

  const user = (name: string, role: UserRole, brandId: number | null = null) =>
    m.save(m.create(User, { name, email: `${name}@t.test`, passwordHash: 'x', role, brandId }));
  customer = asSession(await user('nabila', UserRole.Customer));
  otherCustomer = asSession(await user('rahim', UserRole.Customer));
  samsungRep = asSession(await user('rep', UserRole.BrandAdmin, samsung.id));
  moderator = asSession(await user('mod', UserRole.Moderator));
  notifications = new NotificationService(db.getRepository(Notification), db.getRepository(User), new MailService());
});

afterAll(() => db.destroy());

describe('C6 WatchlistAlertService', () => {
  it('fires once on the lowest verified price, ignores unverified prices, re-arms above target', async () => {
    const service = new WatchlistAlertService(db.getRepository(WatchlistAlert), db.getRepository(Product), db.getRepository(Listing), new WatchlistService(), notifications);
    await service.create(customer.id, { productId: samsungPhone.id, targetPrice: 950 });

    // An unverified 890 must be ignored.
    await db.getRepository(Listing).update(listingA.id, { currentPrice: 890, lastVerified: false });
    expect((await service.checkAll()).fired).toBe(0);

    // A verified 920 fires once...
    await db.getRepository(Listing).update(listingA.id, { currentPrice: 920, lastVerified: true });
    expect((await service.checkAll()).fired).toBe(1);
    expect((await service.checkAll()).fired).toBe(0);
    expect((await notifications.list(customer.id)).unread).toBe(1);

    // ...and re-arms only after the price rises above 950.
    await db.getRepository(Listing).update(listingA.id, { currentPrice: 960 });
    expect((await service.checkAll()).rearmed).toBe(1);
  });

  it('can be paused and edited', async () => {
    const service = new WatchlistAlertService(db.getRepository(WatchlistAlert), db.getRepository(Product), db.getRepository(Listing), new WatchlistService(), notifications);
    const { alert } = await service.create(customer.id, { productId: samsungPhone.id, percentageDrop: 10 });
    expect(alert.baselinePrice).toBe(960);
    await service.update(customer.id, alert.id, { active: false });
    expect((await service.list(customer.id)).find((a) => a.id === alert.id)?.status).toBe('Paused');
    await expect(service.update(otherCustomer.id, alert.id, { active: true })).rejects.toThrow('Alert not found');
  });
});

describe('C7 ConcernService', () => {
  const service = () =>
    new ConcernService(db.getRepository(Concern), db.getRepository(ConcernMessage), db.getRepository(Product), db.getRepository(User), notifications, new SentimentClient());

  it('lets a brand see only its own products, masked, and escalates after 5 days', async () => {
    const { concern: mine } = await service().create(customer, { productId: samsungPhone.id, type: 'fake discount', message: 'Email me at nabila@mail.com please' });
    await service().create(otherCustomer, { productId: waltonTv.id, type: 'misleading price', message: 'Walton price was different.' });

    const brandView = await service().list(samsungRep);
    expect(brandView.map((c) => c.id)).toEqual([mine.id]);
    expect(brandView[0].customerLabel).toMatch(/^Customer #C-/);
    expect(brandView[0].message).toContain('[email removed]');
    expect(brandView[0].customerName).toBeUndefined();

    // 6 days later with no brand reply -> Escalated
    const result = await service().escalateOverdue(new Date(Date.now() + 6 * DAY_MS));
    expect(result.escalated).toBe(2);
    expect((await db.getRepository(Concern).findOneByOrFail({ id: mine.id })).status).toBe(ConcernStatus.Escalated);
  });

  it('moves to Responded on a brand reply, lets the customer rate and resolve it', async () => {
    const { concern } = await service().create(customer, { productId: samsungPhone.id, type: 'product issue', message: 'The box was opened.' });
    await expect(service().rate(customer, concern.id, { rating: 5 })).rejects.toThrow('once it has replied');
    expect((await service().reply(samsungRep, concern.id, { body: 'Sorry, we will replace it.' })).status).toBe('Responded');
    await expect(service().resolve(samsungRep, concern.id)).rejects.toThrow('Only the customer or a moderator');
    expect((await service().rate(customer, concern.id, { rating: 4 })).replyRating).toBe(4);
    expect((await service().resolve(customer, concern.id)).status).toBe('Resolved');
  });

  it('hides other customers’ concerns', async () => {
    const [first] = await service().list(customer);
    await expect(service().thread(otherCustomer, first.id)).rejects.toThrow('Concern not found');
    expect((await service().list(moderator)).length).toBeGreaterThanOrEqual(3);
  });
});

describe('C8 ReviewService', () => {
  // Port 9 has no Python service, so this also tests the keyword fallback (NFR-7).
  process.env.PYTHON_SERVICE_URL = 'http://127.0.0.1:9';
  const service = () => new ReviewService(db.getRepository(Review), db.getRepository(ReviewReport), db.getRepository(Product), db.getRepository(User), new SentimentClient());

  it('keeps one review per user (a second post edits it) and updates the distribution', async () => {
    expect((await service().upsert(customer, samsungPhone.id, { rating: 2, comment: 'Overpriced' })).edited).toBe(false);
    expect((await service().upsert(customer, samsungPhone.id, { rating: 4, comment: 'Fair price now' })).edited).toBe(true);
    await service().upsert(otherCustomer, samsungPhone.id, { rating: 5, comment: 'Great value' });
    const page = await service().forProduct(samsungPhone.id, customer.id);
    expect(page.reviews).toHaveLength(2);
    expect(page.summary).toMatchObject({ average: 4.5, count: 2, distribution: { 4: 1, 5: 1 }, sentiment: { positive: 2, neutral: 0, negative: 0 } });
    expect(page.myReview?.rating).toBe(4);
  });

  it('labels sentiment with the fallback when Python is offline, and gives brands anonymous insights', async () => {
    const saved = await service().upsert(otherCustomer, waltonTv.id, { rating: 1, comment: 'Overpriced and the discount was fake' });
    expect(saved.review).toMatchObject({ sentiment: 'negative', sentimentSource: 'rules' });
    const insights = await service().brandInsightsForUser(samsungRep.id);
    expect(insights.products.map((p) => p.productName)).toEqual(['Galaxy']); // the Walton review is not shown to Samsung
    expect(JSON.stringify(insights)).not.toContain('rahim');
  });

  it('sends reported reviews to moderation; removing hides them from the average', async () => {
    const page = await service().forProduct(samsungPhone.id);
    const others = page.reviews.find((r) => r.user === 'rahim')!;
    await expect(service().report(otherCustomer, others.id, { reason: 'mine' })).rejects.toThrow('your own review');
    await service().report(customer, others.id, { reason: 'Abusive words' });
    await expect(service().report(customer, others.id, { reason: 'again' })).rejects.toThrow('already reported');
    const [report] = await service().openReports();
    await service().resolveReport(moderator, report.id, { decision: 'remove' });
    expect((await service().forProduct(samsungPhone.id)).summary).toMatchObject({ average: 4, count: 1 });
  });
});

describe('C9 BasketService', () => {
  it('saves, reloads and re-optimizes a basket; other users cannot load it', async () => {
    const service = new BasketService(db, db.getRepository(Basket), db.getRepository(ProductVariant), db.getRepository(Listing), new BasketOptimizerService());
    const saved = await service.create(customer.id, { name: 'Test', items: [{ variantId, quantity: 1 }, { variantId, quantity: 1 }] });
    expect(saved.items).toEqual([{ variantId, quantity: 2 }]); // duplicates merged
    // A = 960 x 2 + 60 fee = 1980, B = 1100 x 2 + 0 = 2200
    expect(saved.result.singleStorePlan).toMatchObject({ stores: ['A'], total: 1980 });
    const reloaded = await service.update(customer.id, saved.id, { name: 'Renamed', items: [{ variantId, quantity: 1 }] });
    expect(reloaded.name).toBe('Renamed');
    expect(reloaded.result.singleStorePlan?.total).toBe(1020);
    await expect(service.get(otherCustomer.id, saved.id)).rejects.toThrow('Basket not found');
  });
});
