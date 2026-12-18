/**
 * Integration tests for the B1–B10 brand services against a real (in-memory SQLite)
 * database: approval flow, invite expiry, analyst membership, price-feed re-upload,
 * MAP violation de-duplication, plan limits and sandbox payments.
 */
import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { SessionUser } from './auth/session-user.js';
import { BillingService } from './billing/billing.service.js';
import type { BrandContext } from './brand-access/brand-context.js';
import { PlanService } from './brand-access/plan.service.js';
import { BrandApplicationService } from './brand-account/brand-application.service.js';
import { BrandTeamService } from './brand-account/brand-team.service.js';
import { BrandCatalogService } from './brand-catalog/brand-catalog.service.js';
import { planCatalog } from './common/billing-rules.js';
import { ComplianceService } from './compliance/compliance.service.js';
import {
  allEntities,
  ApplicationStatus,
  Brand,
  BrandApplication,
  BrandInvite,
  Category,
  Channel,
  CompetitorTrack,
  ExportRecord,
  Invoice,
  Listing,
  MapRule,
  MapViolation,
  Notification,
  OfficialPrice,
  OrderUpload,
  PaymentAttempt,
  Plan,
  PriceFeedUpload,
  Product,
  ProductVariant,
  Region,
  Store,
  Subscription,
  Unit,
  User,
  UserRole,
} from './entities/index.js';
import { MailService } from './notification/mail.service.js';
import { NotificationService } from './notification/notification.service.js';
import { EvidenceStorageService } from './submission/evidence-storage.service.js';

let db: DataSource;
let plans: PlanService;
let notifications: NotificationService;
let applications: BrandApplicationService;
let team: BrandTeamService;
let compliance: ComplianceService;
let catalog: BrandCatalogService;
let billing: BillingService;
let applicant: SessionUser;
let admin: SessionUser;
let invitee: SessionUser;
let ctx: BrandContext;
let variant: ProductVariant;
let darazListing: Listing;

const asSession = (u: User): SessionUser => ({ id: u.id, name: u.name, email: u.email, role: u.role });

beforeAll(async () => {
  db = new DataSource({ type: 'better-sqlite3', database: ':memory:', entities: allEntities, synchronize: true });
  await db.initialize();
  const m = db.manager;
  for (const plan of planCatalog) await m.save(m.create(Plan, plan));
  await m.save(m.create(Category, { name: 'Phones' }));
  await m.save(m.create(Unit, { code: 'pcs', name: 'piece', dimension: 'count', toBase: 1 }));
  const dhaka = await m.save(m.create(Region, { name: 'Dhaka' }));
  const online = await m.save(m.create(Channel, { name: 'online marketplace', kind: 'online' }));
  await m.save(m.create(Store, { name: 'Daraz', channelId: online.id, regionId: dhaka.id, deliveryFee: 60 }));

  const user = async (name: string, role: UserRole) => asSession(await m.save(m.create(User, { name, email: `${name}@acme.com`, passwordHash: 'x', role })));
  applicant = await user('owner', UserRole.Customer);
  admin = await user('admin', UserRole.Admin);
  invitee = await user('analyst', UserRole.Customer);

  notifications = new NotificationService(db.getRepository(Notification), db.getRepository(User), new MailService());
  plans = new PlanService(db.getRepository(Plan), db.getRepository(Subscription), db.getRepository(ExportRecord));
  applications = new BrandApplicationService(db, db.getRepository(BrandApplication), db.getRepository(Brand), db.getRepository(User), new EvidenceStorageService(), plans, notifications);
  team = new BrandTeamService(db.getRepository(BrandInvite), db.getRepository(BrandApplication), db.getRepository(Brand), db.getRepository(User), plans, notifications);
  compliance = new ComplianceService(db.getRepository(MapRule), db.getRepository(MapViolation), db.getRepository(ProductVariant), db.getRepository(Listing), db.getRepository(User), notifications);
  catalog = new BrandCatalogService(
    db, db.getRepository(Product), db.getRepository(ProductVariant), db.getRepository(Category), db.getRepository(Unit),
    db.getRepository(Channel), db.getRepository(Store), db.getRepository(PriceFeedUpload), db.getRepository(OfficialPrice), plans, compliance,
  );
  billing = new BillingService(
    db, db.getRepository(Plan), db.getRepository(PaymentAttempt), db.getRepository(Invoice), db.getRepository(CompetitorTrack),
    db.getRepository(PriceFeedUpload), db.getRepository(OrderUpload), plans, notifications,
  );

  // A submitted application (the licence upload itself is covered by the HTTP smoke tests).
  await m.save(m.create(BrandApplication, { applicantId: applicant.id, brandName: 'Acme', officialDomain: 'acme.com', contactEmail: 'owner@acme.com', tradeLicenceNumber: 'TRAD-12345' }));
});

afterAll(async () => {
  await db.destroy();
});

describe('B1 brand verification and team workspace', () => {
  it('needs a reason to reject, and approval makes the applicant a verified Brand Admin on Free', async () => {
    const app = await db.getRepository(BrandApplication).findOneByOrFail({ brandName: 'Acme' });
    await expect(applications.decide(admin, app.id, { decision: 'reject' })).rejects.toThrow();

    const result = await applications.decide(admin, app.id, { decision: 'approve' });
    expect(result.status).toBe(ApplicationStatus.Approved);
    const owner = await db.getRepository(User).findOneByOrFail({ id: applicant.id });
    expect(owner.role).toBe(UserRole.BrandAdmin);
    const brand = await db.getRepository(Brand).findOneByOrFail({ id: owner.brandId! });
    expect(brand.verified).toBe(true);
    expect((await plans.planOf(brand.id)).code).toBe('free');

    // A decided application cannot be decided again.
    await expect(applications.decide(admin, app.id, { decision: 'reject', reason: 'late' })).rejects.toThrow();
    ctx = { userId: owner.id, userName: owner.name, brandId: brand.id, brandName: brand.name, role: 'brand_admin', isAdmin: true };

    // Catalog fixture for this brand.
    const m = db.manager;
    const product = await m.save(m.create(Product, { slug: 'acme-phone', name: 'Acme Phone', brandId: brand.id, categoryId: 1 }));
    variant = await m.save(m.create(ProductVariant, { productId: product.id, label: '128GB', quantity: 1, unitId: 1, sku: 'ACME-128', msrp: 20000 }));
    darazListing = await m.save(m.create(Listing, { variantId: variant.id, storeId: 1, currentPrice: 17000, lastVerified: true, lastObservedAt: new Date() }));
  });

  it('expired invites cannot be accepted; a fresh invite makes the customer an analyst', async () => {
    const m = db.manager;
    await m.save(m.create(BrandInvite, { brandId: ctx.brandId, email: invitee.email, token: 'old-token', invitedById: ctx.userId, expiresAt: new Date(Date.now() - 60_000) }));
    await expect(team.accept(invitee, 'old-token')).rejects.toThrow(/expired/);

    const invite = await team.invite(ctx, invitee.email);
    const token = invite.link.split('invite=')[1];
    const stranger = { ...invitee, email: 'someone@else.com' };
    await expect(team.accept(stranger, token)).rejects.toThrow(/different email/);

    await team.accept(invitee, token);
    const joined = await db.getRepository(User).findOneByOrFail({ id: invitee.id });
    expect(joined.role).toBe(UserRole.BrandAnalyst);
    expect(joined.brandId).toBe(ctx.brandId);
    await expect(team.accept(invitee, token)).rejects.toThrow();
  });
});

describe('B2 + B4 official price feed and MAP monitoring', () => {
  const csv = (price: number) => `sku,channel,store,price\nACME-128,online marketplace,Daraz,${price}\nNOPE-1,online marketplace,Daraz,100\n`;

  it('reports each row, and a re-upload updates the same official price instead of duplicating it', async () => {
    const first = await catalog.uploadFeed(ctx, { fileName: 'feed.csv', csv: csv(19000) });
    expect(first.report.map((r) => r.status)).toEqual(['imported', 'rejected']);
    expect(first.report[1].reason).toMatch(/Unknown SKU/);

    const second = await catalog.uploadFeed(ctx, { fileName: 'feed.csv', csv: csv(18500) });
    expect(second.report[0].status).toBe('updated');
    expect(await db.getRepository(OfficialPrice).countBy({ brandId: ctx.brandId })).toBe(1);
    const listing = await db.getRepository(Listing).findOneByOrFail({ id: darazListing.id });
    expect(listing.lastSource).toBe('brand');
  });

  it('flags a verified seller price below MAP once, however many scans run, and notifies the team', async () => {
    // The brand feed set Daraz's cached price; make it a seller price again.
    await db.getRepository(Listing).update(darazListing.id, { currentPrice: 17000, lastSource: 'verified', lastVerified: true });
    await compliance.upsertRule(ctx, variant.id, { minAdvertisedPrice: 18000 });
    await compliance.scan(ctx.brandId);
    await compliance.scan(ctx.brandId);
    const open = await db.getRepository(MapViolation).findBy({ brandId: ctx.brandId });
    expect(open).toHaveLength(1);
    expect(open[0].kind).toBe('below_map');
    const notes = await db.getRepository(Notification).countBy({ userId: invitee.id, kind: 'brand' });
    expect(notes).toBeGreaterThan(0);

    await compliance.update(ctx, open[0].id, { status: 'Resolved' });
    await expect(compliance.update(ctx, open[0].id, { status: 'Acknowledged' })).rejects.toThrow();
  });
});

describe('B10 subscription plans', () => {
  it('a declined sandbox payment leaves the plan on Free; a good card upgrades and issues an invoice', async () => {
    const card = { planCode: 'pro' as const, expiry: '12/30', cvc: '123', cardholder: 'Owner' };
    await expect(billing.upgrade(ctx, { ...card, cardNumber: '4000000000000002' })).rejects.toThrow(/Payment failed/);
    expect((await plans.planOf(ctx.brandId)).code).toBe('free');
    expect(await db.getRepository(Invoice).countBy({ brandId: ctx.brandId })).toBe(0);

    const ok = await billing.upgrade(ctx, { ...card, cardNumber: '4242 4242 4242 4242' });
    expect(ok.invoice.number).toMatch(/^BT-INV-/);
    expect((await plans.planOf(ctx.brandId)).code).toBe('pro');
    expect(await db.getRepository(PaymentAttempt).countBy({ brandId: ctx.brandId })).toBe(2);
  });

  it('Free limits are enforced on the server', async () => {
    await billing.downgrade(ctx);
    const free = planCatalog.find((p) => p.code === 'free')!;
    await expect(plans.assertCompetitorSlot(ctx.brandId, free.maxCompetitors)).rejects.toThrow();
    await expect(plans.assertUploadAllowed(ctx.brandId, 10, free.maxUploadRows + 1)).rejects.toThrow();
    await expect(plans.assertCompetitorSlot(ctx.brandId, free.maxCompetitors - 1)).resolves.toBeUndefined();
  });
});
