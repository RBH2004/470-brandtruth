/**
 * Integration tests for P1–P9 against a real in-memory SQLite database.
 * Services are built by hand (as in the other integration specs); the Python service is off,
 * so the TypeScript fallbacks run – the same rules the Python models implement.
 */
import 'reflect-metadata';
import { BadRequestException, ConflictException, ForbiddenException, NotFoundException, UnauthorizedException } from '@nestjs/common';
import bcrypt from 'bcryptjs';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DataSource } from 'typeorm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AdminHealthService } from './admin/admin-health.service.js';
import { AdminUsersService } from './admin/admin-users.service.js';
import { MasterDataService } from './admin/master-data.service.js';
import { AnomalyService } from './anomaly/anomaly.service.js';
import { AuditLogSubscriber } from './audit/audit.subscriber.js';
import { AuditService } from './audit/audit.service.js';
import type { SessionUser } from './auth/session-user.js';
import { ChannelGapService } from './catalog/channel-gap.service.js';
import { stripPii } from './common/engagement-rules.js';
import { PriceNormalizationService } from './common/price-normalization.service.js';
import { suppressSmallGroup } from './common/privacy-rules.js';
import { TrustService } from './common/trust.service.js';
import {
  allEntities,
  ApplicationStatus,
  AuditLog,
  Brand,
  BrandApplication,
  Category,
  Channel,
  FlagKind,
  FlagStatus,
  Listing,
  MatchCandidate,
  MatchStatus,
  ModerationAction,
  ModerationFlag,
  ObservationSource,
  PriceObservation,
  PriceSubmission,
  Product,
  ProductVariant,
  Region,
  Review,
  Store,
  SubmissionStatus,
  Unit,
  User,
  UserRole,
  VerificationVote,
  VoteDecision,
  WatchlistAlert,
} from './entities/index.js';
import { ForecastService } from './forecast/forecast.service.js';
import { MatchingService } from './matching/matching.service.js';
import { MlClient } from './ml/ml.client.js';
import { AppealService } from './moderation/appeal.service.js';
import { ModerationService } from './moderation/moderation.service.js';
import { PrivacyService } from './privacy/privacy.service.js';
import { ProvenanceService } from './provenance/provenance.service.js';
import { ReputationService } from './reputation/reputation.service.js';
import { EvidenceStorageService } from './submission/evidence-storage.service.js';
import { SubmissionOutcomeService } from './submission/submission-outcome.service.js';
import { SubmissionService } from './submission/submission.service.js';
import { VerificationService } from './verification/verification.service.js';

process.env.EVIDENCE_DIR = mkdtempSync(join(tmpdir(), 'bt-evidence-'));
const DAY_MS = 86_400_000;
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
const receipt = () => [{ originalname: 'r.png', mimetype: 'image/png', size: PNG.length, buffer: PNG }];
const asSession = (u: User): SessionUser => ({ id: u.id, name: u.name, email: u.email, role: u.role });

let db: DataSource;
let audit: AuditService;
let outcome: SubmissionOutcomeService;
let trust: TrustService;
let matching: MatchingService;
let anomaly: AnomalyService;
let moderation: ModerationService;
let appeals: AppealService;
let submissions: SubmissionService;
let verification: VerificationService;
let forecast: ForecastService;
let masterData: MasterDataService;
let admin: SessionUser;
let moderator: SessionUser;
let moderator2: SessionUser;
let alice: SessionUser;
let bob: SessionUser;
let carol: SessionUser;
let phone: ProductVariant;
let rareVariant: ProductVariant;
let shopDhaka: Store;
let onlineStore: Store;
let shopSylhet: Store;
let phones: Category;

beforeAll(async () => {
  db = new DataSource({ type: 'better-sqlite3', database: ':memory:', entities: allEntities, subscribers: [AuditLogSubscriber], synchronize: true });
  await db.initialize();
  const m = db.manager;
  const samsung = await m.save(m.create(Brand, { name: 'Samsung' }));
  phones = await m.save(m.create(Category, { name: 'Mobile Phones' }));
  const pcs = await m.save(m.create(Unit, { code: 'pcs', name: 'piece', dimension: 'count', toBase: 1 }));
  await m.save(m.create(Unit, { code: 'g', name: 'gram', dimension: 'mass', toBase: 1 }));
  const dhaka = await m.save(m.create(Region, { name: 'Dhaka' }));
  const sylhet = await m.save(m.create(Region, { name: 'Sylhet' }));
  const online = await m.save(m.create(Channel, { name: 'online marketplace', kind: 'online' }));
  const shop = await m.save(m.create(Channel, { name: 'physical shop', kind: 'in_store' }));
  onlineStore = await m.save(m.create(Store, { name: 'Daraz', channelId: online.id, regionId: dhaka.id, deliveryFee: 100 }));
  shopDhaka = await m.save(m.create(Store, { name: 'Star Tech', channelId: shop.id, regionId: dhaka.id, deliveryFee: 0 }));
  shopSylhet = await m.save(m.create(Store, { name: 'Gadget & Gear', channelId: shop.id, regionId: sylhet.id, deliveryFee: 0 }));
  const a05 = await m.save(m.create(Product, { slug: 'samsung-galaxy-a05', name: 'Samsung Galaxy A05', brandId: samsung.id, categoryId: phones.id }));
  phone = await m.save(m.create(ProductVariant, { productId: a05.id, label: '4GB/128GB', quantity: 1, unitId: pcs.id, gtin: '8900000079193' }));
  const a15 = await m.save(m.create(Product, { slug: 'samsung-galaxy-a15', name: 'Samsung Galaxy A15', brandId: samsung.id, categoryId: phones.id }));
  rareVariant = await m.save(m.create(ProductVariant, { productId: a15.id, label: '8GB/256GB', quantity: 1, unitId: pcs.id }));

  // 60 days of stable verified prices for the A05 at three stores (enough for P3 z-scores and P5).
  const now = Date.now();
  for (const [store, level] of [[onlineStore, 13000], [shopDhaka, 13600], [shopSylhet, 13900]] as const) {
    const listing = await m.save(m.create(Listing, { variantId: phone.id, storeId: store.id, currentPrice: level, lastVerified: true, lastObservedAt: new Date(now - DAY_MS) }));
    for (let d = 60; d >= 1; d -= 2) {
      await m.save(m.create(PriceObservation, { listingId: listing.id, price: level + ((d * 7) % 5) * 10, observedAt: new Date(now - d * DAY_MS), verified: true, source: ObservationSource.Seed }));
    }
  }
  const rareListing = await m.save(m.create(Listing, { variantId: rareVariant.id, storeId: shopDhaka.id, currentPrice: 26000, lastVerified: true }));
  await m.save(m.create(PriceObservation, { listingId: rareListing.id, price: 26000, observedAt: new Date(now - 3 * DAY_MS), verified: true, source: ObservationSource.Seed }));

  const user = async (name: string, role: UserRole, trustScore = 1) =>
    asSession(await m.save(m.create(User, { name, email: `${name}@t.test`, passwordHash: await bcrypt.hash('Secret@123', 4), role, trustScore })));
  admin = await user('admin', UserRole.Admin, 3);
  moderator = await user('mitu', UserRole.Moderator, 2.5);
  moderator2 = await user('rana', UserRole.Moderator, 2.5);
  alice = await user('alice', UserRole.Customer, 1);
  bob = await user('bob', UserRole.Customer, 1.4);
  carol = await user('carol', UserRole.Customer, 2.2);
  await m.save(m.create(BrandApplication, { applicantId: alice.id, brandName: 'Pran', officialDomain: 'pran.test', contactEmail: 'a@pran.test', tradeLicenceNumber: 'TL-1', status: ApplicationStatus.Submitted } as Partial<BrandApplication>));

  const ml = new MlClient();
  ml.disabled = true;
  audit = new AuditService(db);
  trust = new TrustService(audit);
  outcome = new SubmissionOutcomeService(trust, audit);
  matching = new MatchingService(db, new PriceNormalizationService(), ml, audit);
  anomaly = new AnomalyService(db, outcome, ml, audit);
  moderation = new ModerationService(db, outcome, trust, matching, undefined, audit);
  appeals = new AppealService(db, outcome, trust, undefined, audit);
  forecast = new ForecastService(db, ml, audit);
  masterData = new MasterDataService(db, audit);
  submissions = new SubmissionService(
    db,
    db.getRepository(PriceSubmission),
    db.getRepository(ProductVariant),
    db.getRepository(Store),
    db.getRepository(Listing),
    db.getRepository('Evidence'),
    new EvidenceStorageService(),
    outcome,
    anomaly,
    audit,
  );
  verification = new VerificationService(db, db.getRepository(PriceSubmission), db.getRepository(VerificationVote), outcome, anomaly, audit);
});

afterAll(() => db.destroy());

describe('P1 cross-catalog product matching', () => {
  it('auto-matches an exact GTIN, sends an unclear title to review and creates a new product below 0.60', async () => {
    const result = await matching.importListings(moderator, {
      rows: [
        { title: 'Phone with barcode', brand: 'Samsung', gtin: '8900000079193', store: 'Daraz', price: 13100 },
        { title: 'Galaxy A15', brand: 'Samsung', store: 'Daraz', price: 21000 },
        { title: 'Nokia G42 5G', brand: 'Nokia', category: 'Mobile Phones', store: 'Daraz', price: 21999 },
        { title: 'Unknown thing', brand: 'Nobody', store: 'Nowhere', price: 10 },
      ],
    });
    expect(result.results.map((r) => r.status)).toEqual(['auto_matched', 'pending_review', 'new_product', 'rejected']);
    const gtinRow = await db.getRepository(MatchCandidate).findOneByOrFail({ id: result.results[0].candidateId! });
    expect(gtinRow.method).toBe('gtin');
    expect(gtinRow.resultVariantId).toBe(phone.id);
    // The listing gets an unverified "import" price until the community confirms it.
    const listing = await db.getRepository(Listing).findOneByOrFail({ id: gtinRow.listingId! });
    const obs = await db.getRepository(PriceObservation).findOneByOrFail({ listingId: listing.id, source: ObservationSource.Import });
    expect(obs.verified).toBe(false);
    expect(await db.getRepository(Product).existsBy({ slug: 'nokia-g42-5g' })).toBe(true);
  });

  it('lets a moderator settle an unclear match from the console, with a reason', async () => {
    const flag = await db.getRepository(ModerationFlag).findOneByOrFail({ kind: FlagKind.Match, status: FlagStatus.Open });
    await expect(moderation.decide(moderator, 'match', flag.id, { decision: 'link', reason: 'no' })).rejects.toBeInstanceOf(BadRequestException);
    await moderation.decide(moderator, 'match', flag.id, { decision: 'link', reason: 'Same model, different storage label.', variantId: rareVariant.id });
    const candidate = await db.getRepository(MatchCandidate).findOneByOrFail({ id: flag.matchCandidateId! });
    expect(candidate.status).toBe(MatchStatus.Linked);
    expect(candidate.resultVariantId).toBe(rareVariant.id);
  });

  it(`reports precision on the labelled set`, async () => {
    const report = await matching.evaluation();
    expect(report.typescript.pairs).toBeGreaterThanOrEqual(100);
    expect(report.typescript.precision).toBeGreaterThanOrEqual(0.95);
  });
});

describe('P2 normalization and online vs in-store', () => {
  it('compares the online median (with delivery) against each region', async () => {
    const svc = new ChannelGapService(db.getRepository(Product), db.getRepository(PriceObservation), new PriceNormalizationService());
    const gap = await svc.forProduct('samsung-galaxy-a05');
    const v = gap.variants[0];
    expect(v.onlineMedian).toBeGreaterThan(13000); // shelf price + ৳100 delivery
    expect(v.regions.map((r) => r.region)).toEqual(['Dhaka', 'Sylhet']);
    expect(v.regions.every((r) => r.cheaper === 'online')).toBe(true);
    expect(() => svc.normalize({ price: 100, pack: '500 g', compareUnit: 'l' })).toThrow(BadRequestException);
  });
});

describe('P3 suspicious price & manipulation detection', () => {
  it('flags a statistical outlier submission into the moderation queue', async () => {
    const res = await submissions.create(alice, { variantId: phone.id, storeId: shopDhaka.id, price: 11500 }, receipt());
    expect(res.flagged).toBe(true);
    const flag = await db.getRepository(ModerationFlag).findOneByOrFail({ submissionId: res.submission.id });
    expect(flag.kind).toBe(FlagKind.Anomaly);
    expect((flag.details as any).z).toBeLessThan(-3);
  });

  it('flags more than 10 submissions from one account within an hour', async () => {
    const listing = await db.getRepository(Listing).findOneByOrFail({ variantId: phone.id, storeId: onlineStore.id });
    for (let i = 0; i < 11; i++) {
      await db.getRepository(PriceSubmission).save({ userId: bob.id, listingId: listing.id, price: 13000, observedAt: new Date(), status: SubmissionStatus.Pending, confirmScore: 0, disputeCount: 0 });
    }
    const flag = await anomaly.checkBurst(bob.id);
    expect(flag?.kind).toBe(FlagKind.Burst);
    expect(await anomaly.checkBurst(bob.id)).toBeNull(); // one open flag per account
  });

  it('flags two accounts that confirm each other 3+ times', async () => {
    const listing = await db.getRepository(Listing).findOneByOrFail({ variantId: phone.id, storeId: shopSylhet.id });
    const ids: number[] = [];
    for (const author of [alice, carol, alice]) {
      const s = await db.getRepository(PriceSubmission).save({ userId: author.id, listingId: listing.id, price: 13900, observedAt: new Date(), status: SubmissionStatus.Pending, confirmScore: 0, disputeCount: 0 });
      ids.push(s.id);
    }
    await verification.castVote(carol, ids[0], VoteDecision.Confirm);
    await verification.castVote(alice, ids[1], VoteDecision.Confirm);
    await verification.castVote(carol, ids[2], VoteDecision.Confirm);
    const flag = await db.getRepository(ModerationFlag).findOneBy({ kind: FlagKind.Collusion, status: FlagStatus.Open });
    expect(flag).not.toBeNull();
    expect([flag!.subjectUserId!, flag!.relatedUserId!].sort((a, b) => a - b)).toEqual([alice.id, carol.id].sort((a, b) => a - b));
  });

  it('puts every flag in one queue, highest severity first', async () => {
    const queue = await moderation.queue();
    const kinds = queue.map((c) => c.kind);
    expect(kinds).toEqual(expect.arrayContaining(['anomaly', 'burst', 'collusion']));
    for (let i = 1; i < queue.length; i++) expect(queue[i - 1].severity).toBeGreaterThanOrEqual(queue[i].severity);
  });
});

describe('P4 + P6 decisions, trust and appeals', () => {
  it('rejecting a flagged price costs trust, records the action and allows one appeal decided by another moderator', async () => {
    const flag = await db.getRepository(ModerationFlag).findOneByOrFail({ kind: FlagKind.Anomaly, status: FlagStatus.Open });
    const before = (await db.getRepository(User).findOneByOrFail({ id: alice.id })).trustScore;
    await moderation.decide(moderator, 'anomaly', flag.id, { decision: 'reject', reason: 'Receipt shows a different model.' });
    const after = (await db.getRepository(User).findOneByOrFail({ id: alice.id })).trustScore;
    expect(after).toBeCloseTo(before - 0.3, 5);

    const action = await db.getRepository(ModerationAction).findOneByOrFail({ caseId: flag.id, caseKind: 'anomaly' });
    expect(action.appealable).toBe(true);
    // Only the person the decision was about can appeal (others get a 404, so they learn nothing).
    await expect(appeals.create(bob, action.id, { reason: 'Not my submission but I object.' })).rejects.toBeInstanceOf(NotFoundException);
    const appeal = await appeals.create(alice, action.id, { reason: 'The receipt is for the A05, see the barcode.' });
    await expect(appeals.create(alice, action.id, { reason: 'Second try at the same appeal.' })).rejects.toBeInstanceOf(ConflictException);

    await expect(appeals.decide(moderator, appeal.appeal.id, { outcome: 'overturn', reason: 'Changed my mind' })).rejects.toBeInstanceOf(ForbiddenException);
    await appeals.decide(moderator2, appeal.appeal.id, { outcome: 'overturn', reason: 'Barcode on the receipt matches.' });
    const submission = await db.getRepository(PriceSubmission).findOneByOrFail({ id: flag.submissionId! });
    expect(submission.status).toBe(SubmissionStatus.Verified);
    const restored = (await db.getRepository(User).findOneByOrFail({ id: alice.id })).trustScore;
    expect(restored).toBeGreaterThan(after);
  });

  it('confirming a burst lowers the account trust by 0.5', async () => {
    const flag = await db.getRepository(ModerationFlag).findOneByOrFail({ kind: FlagKind.Burst, status: FlagStatus.Open });
    const before = (await db.getRepository(User).findOneByOrFail({ id: bob.id })).trustScore;
    await moderation.decide(moderator, 'burst', flag.id, { decision: 'confirm', reason: 'Eleven identical receipts in 40 minutes.' });
    expect((await db.getRepository(User).findOneByOrFail({ id: bob.id })).trustScore).toBeCloseTo(before - 0.5, 5);
  });

  it('shows level, badges and trust history', async () => {
    const rep = new ReputationService(db);
    const profile = await rep.profile(alice.id);
    expect(profile.level).toBeDefined();
    expect(profile.history.length).toBeGreaterThan(0);
    expect(profile.voteWeight).toBe(profile.trustScore);
  });
});

describe('P5 price forecast', () => {
  it('forecasts only variants with 30+ verified observations, with a backtest error', async () => {
    const result = await forecast.refreshAll(admin);
    expect(result.forecast).toBe(1);
    const page = await forecast.forProduct('samsung-galaxy-a05');
    expect(page.variants[0]).toMatchObject({ eligible: true });
    expect(['likely_to_drop', 'stable', 'likely_to_rise']).toContain(page.variants[0].direction);
    expect(page.variants[0].mape).not.toBeNull();
    const rare = await forecast.forProduct('samsung-galaxy-a15');
    expect(rare.variants[0]).toMatchObject({ eligible: false });
  });
});

describe('P7 privacy & anonymization', () => {
  it('hides small groups from brands and strips contact details', () => {
    expect(suppressSmallGroup(42, 4)).toEqual({ value: null, suppressed: true });
    expect(suppressSmallGroup(42, 5)).toEqual({ value: 42, suppressed: false });
    expect(stripPii('call 01712-345678 or mail me@x.com')).toBe('call [phone removed] or mail [email removed]');
  });

  it('exports the user data and anonymizes the account on delete, keeping price data', async () => {
    const privacy = new PrivacyService(db, audit);
    await db.getRepository(WatchlistAlert).save({ userId: alice.id, productId: (await db.getRepository(Product).findOneByOrFail({ slug: 'samsung-galaxy-a05' })).id, targetPrice: 12000 });
    await db.getRepository(Review).save({ userId: alice.id, productId: (await db.getRepository(Product).findOneByOrFail({ slug: 'samsung-galaxy-a05' })).id, rating: 4, comment: 'Good. Call 01712-345678.' });
    const data = await privacy.export(alice.id);
    expect(data.account.email).toBe('alice@t.test');
    expect(data.priceSubmissions.length).toBeGreaterThan(0);
    expect(data.watchlistAlerts).toHaveLength(1);

    const submissionsBefore = await db.getRepository(PriceSubmission).countBy({ userId: alice.id });
    await expect(privacy.deleteAccount(alice.id, 'wrong')).rejects.toBeInstanceOf(UnauthorizedException);
    await privacy.deleteAccount(alice.id, 'Secret@123');
    const gone = await db.getRepository(User).findOneByOrFail({ id: alice.id });
    expect(gone.name).toBe(`Deleted user #${alice.id}`);
    expect(gone.email).not.toContain('alice');
    expect(gone.deletedAt).not.toBeNull();
    expect(await db.getRepository(WatchlistAlert).countBy({ userId: alice.id })).toBe(0);
    expect(await db.getRepository(PriceSubmission).countBy({ userId: alice.id })).toBe(submissionsBefore);
    expect((await db.getRepository(Review).findOneByOrFail({ userId: alice.id })).comment).toContain('[phone removed]');
    await expect(privacy.deleteAccount(admin.id, 'Secret@123')).rejects.toBeInstanceOf(ForbiddenException);
  });
});

describe('P8 provenance & audit trail', () => {
  it('cannot update or delete audit entries, and the hash chain verifies', async () => {
    const row = await db.getRepository(AuditLog).findOneOrFail({ where: {}, order: { id: 'ASC' } });
    row.summary = 'tampered';
    await expect(db.getRepository(AuditLog).save(row)).rejects.toThrow();
    await expect(db.getRepository(AuditLog).remove(row)).rejects.toThrow();
    await expect(db.getRepository(AuditLog).update(row.id, { summary: 'tampered' })).rejects.toThrow();
    await expect(db.getRepository(AuditLog).delete(row.id)).rejects.toThrow();
    expect((await audit.verify()).valid).toBe(true);
    const log = await audit.list({ actorId: moderator.id });
    expect(log.entries.length).toBeGreaterThan(0);
    expect(log.entries.every((e) => e.actor.id === moderator.id)).toBe(true);
  });

  it('explains a verified price step by step', async () => {
    const provenance = new ProvenanceService(db, audit, new ReputationService(db));
    const obs = await db.getRepository(PriceObservation).findOneByOrFail({ source: ObservationSource.Moderator });
    const path = (await provenance.forObservation(obs.id)) as any;
    expect(path.verified).toBe(true);
    const titles = path.steps.map((s: { title: string }) => s.title);
    expect(titles[0]).toBe('Submitted with evidence');
    expect(titles).toContain('Sent to moderators');
    expect(path.audit.length).toBeGreaterThan(0);
    expect(path.sourceReliability.level).toBeDefined();
  });
});

describe('P9 admin dashboard & master data', () => {
  it('a deactivated store keeps its history but takes no new submissions', async () => {
    const historyBefore = await db.getRepository(PriceObservation).count({ where: { listing: { storeId: shopSylhet.id } } });
    await masterData.setActive('stores', shopSylhet.id, false, 'Shop closed for good.', admin);
    await expect(submissions.create(carol, { variantId: phone.id, storeId: shopSylhet.id, price: 13900 }, receipt())).rejects.toThrow(/deactivated/);
    expect(await db.getRepository(PriceObservation).count({ where: { listing: { storeId: shopSylhet.id } } })).toBe(historyBefore);
    const options = await masterData.options();
    expect(options.stores.map((s) => s.id)).not.toContain(shopSylhet.id);
    await expect(masterData.remove('stores', shopSylhet.id, admin)).rejects.toBeInstanceOf(ConflictException);
  });

  it('only accepts active master data in forms', async () => {
    const region = await db.getRepository(Region).findOneByOrFail({ name: 'Sylhet' });
    await masterData.setActive('regions', region.id, false, 'Merged into another region.', admin);
    const channel = await db.getRepository(Channel).findOneByOrFail({ name: 'physical shop' });
    await expect(masterData.create('stores', { name: 'New shop', channelId: channel.id, regionId: region.id }, admin)).rejects.toBeInstanceOf(BadRequestException);
    await expect(masterData.create('categories', { name: 'Mobile Phones' }, admin)).rejects.toBeInstanceOf(ConflictException);
  });

  it('health metrics equal direct database counts', async () => {
    const health = await new AdminHealthService(db, undefined, audit).health();
    expect(health.moderation.openFlags).toBe(await db.getRepository(ModerationFlag).countBy({ status: FlagStatus.Open }));
    expect(health.pendingBrandApplications).toBe(await db.getRepository(BrandApplication).countBy({ status: ApplicationStatus.Submitted }));
    expect(health.coverage.totalVariants).toBe(await db.getRepository(ProductVariant).count());
    expect(health.auditChain?.valid).toBe(true);
  });

  it('switches customer and moderator roles, never your own', async () => {
    const users = new AdminUsersService(db, audit);
    await users.changeRole(admin, bob.id, 'moderator', 'Trained on the console.');
    expect((await db.getRepository(User).findOneByOrFail({ id: bob.id })).role).toBe(UserRole.Moderator);
    await expect(users.changeRole(admin, admin.id, 'customer', 'Trying to demote myself')).rejects.toBeInstanceOf(ForbiddenException);
    const entries = await audit.list({ action: 'user.role_changed' });
    expect(entries.total).toBe(1);
  });
});
