/**
 * P1–P9 demo data. Runs after the main seed transaction and drives the real services
 * (matching, anomaly detection, moderation, appeals, forecasts, privacy, master data),
 * so every number on the new screens comes from the same code the app runs.
 * The Python service is switched off here (MlClient.disabled) so the seed is deterministic.
 */
import { In, type DataSource } from 'typeorm';
import { AdminHealthService } from '../../admin/admin-health.service.js';
import { MasterDataService } from '../../admin/master-data.service.js';
import { AnomalyService } from '../../anomaly/anomaly.service.js';
import { AuditService } from '../../audit/audit.service.js';
import type { SessionUser } from '../../auth/session-user.js';
import { median } from '../../common/community-rules.js';
import { PriceNormalizationService } from '../../common/price-normalization.service.js';
import { TrustService } from '../../common/trust.service.js';
import {
  Channel,
  Evidence,
  FlagKind,
  Listing,
  ModerationAction,
  ModerationFlag,
  ObservationSource,
  PriceObservation,
  PriceSubmission,
  Region,
  SubmissionStatus,
  User,
  UserRole,
  VerificationVote,
  VoteDecision,
} from '../../entities/index.js';
import { ForecastService } from '../../forecast/forecast.service.js';
import { MatchingService } from '../../matching/matching.service.js';
import { MlClient } from '../../ml/ml.client.js';
import { AppealService } from '../../moderation/appeal.service.js';
import { ModerationService } from '../../moderation/moderation.service.js';
import { PrivacyService } from '../../privacy/privacy.service.js';
import { SubmissionOutcomeService } from '../../submission/submission-outcome.service.js';

const DAY_MS = 24 * 60 * 60 * 1000;
const session = (u: User): SessionUser => ({ id: u.id, name: u.name, email: u.email, role: u.role });

export async function seedPlatformFeatures(dataSource: DataSource, passwordHash: string) {
  const ml = new MlClient();
  ml.disabled = true;
  const audit = new AuditService(dataSource);
  const trust = new TrustService(audit);
  const outcome = new SubmissionOutcomeService(trust, audit);
  const matching = new MatchingService(dataSource, new PriceNormalizationService(), ml, audit);
  const anomaly = new AnomalyService(dataSource, outcome, ml, audit);
  const forecast = new ForecastService(dataSource, ml, audit);
  const moderation = new ModerationService(dataSource, outcome, trust, matching, undefined, audit);
  const appeals = new AppealService(dataSource, outcome, trust, undefined, audit);
  const masterData = new MasterDataService(dataSource, audit);

  const users = dataSource.getRepository(User);
  const byEmail = async (email: string) => users.findOneByOrFail({ email });
  const admin = await byEmail('admin@brandtruth.test');
  const moderator = await byEmail('moderator@brandtruth.test');
  const nabila = await byEmail('nabila@brandtruth.test');
  const rahim = await byEmail('rahim@brandtruth.test');
  const tahmid = await byEmail('tahmid@brandtruth.test');

  await audit.record({ action: 'seed.completed', entityType: 'system', actor: null, summary: 'Demo data loaded (npm run seed). Earlier history has no audit entries.' });

  // ---------- P9: a store that was retired (history kept, hidden from new submissions) ----------
  const shop = await dataSource.getRepository(Channel).findOneByOrFail({ name: 'physical shop' });
  const dhaka = await dataSource.getRepository(Region).findOneByOrFail({ name: 'Dhaka' });
  const oldStore = await masterData.create('stores', { name: 'Elephant Road Gadget Point', channelId: shop.id, regionId: dhaka.id, deliveryFee: 0 }, session(admin));
  const donorListings = await dataSource.getRepository(Listing).find({ where: { store: { name: 'Star Tech' } }, take: 3, order: { id: 'ASC' } });
  for (const donor of donorListings) {
    const price = Math.round(Number(donor.currentPrice ?? 1000) * 1.02);
    const listing = await dataSource.getRepository(Listing).save(
      dataSource.getRepository(Listing).create({ variantId: donor.variantId, storeId: oldStore.id, currentPrice: price, lastObservedAt: new Date(Date.now() - 20 * DAY_MS), lastVerified: true, lastSource: ObservationSource.Seed } as Partial<Listing>),
    );
    for (const daysAgo of [60, 40, 20]) {
      await dataSource.getRepository(PriceObservation).save({ listingId: listing.id, price, observedAt: new Date(Date.now() - daysAgo * DAY_MS), verified: true, source: ObservationSource.Seed });
    }
  }
  await masterData.setActive('stores', oldStore.id, false, 'Shop closed in November; keep its price history.', session(admin));

  // ---------- P1: a store listing import (GTIN, confident text, unclear, new product) ----------
  const gtinVariants = await dataSource.getRepository(Listing).manager.query(
    `SELECT v.gtin AS gtin, p.name AS name, b.name AS brand FROM product_variants v JOIN products p ON p.id = v.productId JOIN brands b ON b.id = p.brandId WHERE v.gtin IS NOT NULL ORDER BY v.id LIMIT 2`,
  );
  const imported = await matching.importListings(session(moderator), {
    rows: [
      { title: `${gtinVariants[0].name} (barcode scan)`, brand: gtinVariants[0].brand, gtin: gtinVariants[0].gtin, store: 'Daraz', price: 14199 },
      { title: `${gtinVariants[1].name} official`, brand: gtinVariants[1].brand, gtin: gtinVariants[1].gtin, store: 'Pickaboo', price: 22400 },
      { title: 'SAMSUNG Galaxy A15 8GB / 256GB Official', brand: 'Samsung', store: 'Daraz', price: 26499 },
      { title: 'Redmi Note 13 Pro 8GB 256GB', brand: 'Xiaomi', store: 'Pickaboo', price: 42500 },
      { title: 'Nokia G42 5G 6GB/128GB', brand: 'Nokia', category: 'Mobile Phones', store: 'Pickaboo', price: 21999 },
      { title: 'Samsung Galaxy A35 5G 8GB/128GB', brand: 'Samsung', store: 'Elephant Road Gadget Point', price: 41500 },
      { title: 'Teer Soybean', brand: 'Teer', pack: '5 L', store: 'Chaldal', price: 845 },
      { title: 'Radhuni Kashmiri Chili Powder', brand: 'Radhuni', category: 'Spices', pack: '200 g', store: 'Chaldal', price: 190 },
      { title: 'Ispahani Mirzapore Best Leaf Tea', brand: 'Ispahani', category: 'Tea & Coffee', pack: '400 g', store: 'Shwapno', price: 260 },
    ],
  });

  // ---------- P3: one statistical outlier submission ----------
  const evidenceFor = async (submissionId: number) =>
    dataSource.getRepository(Evidence).save({ submissionId, kind: 'receipt', originalName: 'receipt.png', storedName: 'seed-receipt.png', mimeType: 'image/png', sizeBytes: 68 });
  const recentListings = await dataSource.getRepository(Listing).find({ where: { lastVerified: true, store: { active: true } }, relations: { store: true }, order: { id: 'ASC' } });
  const tahmidSession = session(tahmid);
  let anomalyFlag: ModerationFlag | null = null;
  for (const listing of recentListings.filter((_, i) => i % 7 === 3)) {
    const history = await anomaly.verifiedHistory(listing.variantId);
    const mid = median(history);
    if (!mid || history.length < 8) continue;
    const price = Math.round(mid * 0.78);
    const check = await anomaly.checkPrice(price, history);
    if (!check.outlier || (check.z ?? 0) > 8) continue;
    anomalyFlag = await dataSource.transaction(async (m) => {
      const submission = await m.save(
        m.create(PriceSubmission, { userId: tahmidSession.id, listingId: listing.id, price, observedAt: new Date(Date.now() - 3 * 3600_000), status: SubmissionStatus.Pending, referenceMedian: mid, deviation: Math.abs(price - mid) / mid, confirmScore: 0, disputeCount: 0, note: 'Flash sale price at the counter.' }),
      );
      await m.save(m.create(Evidence, { submissionId: submission.id, kind: 'photo', originalName: 'shelf.png', storedName: 'seed-receipt.png', mimeType: 'image/png', sizeBytes: 68 }));
      return outcome.sendToModeration(m, submission, anomaly.describe(check), FlagKind.Anomaly, 2, { deviation: submission.deviation, referenceMedian: mid, ...check });
    });
    break;
  }

  // ---------- P3: a burst account (11 submissions in one hour) ----------
  const rafi = await users.save(users.create({ name: 'Rafi Chowdhury', email: 'rafi@brandtruth.test', role: UserRole.Customer, trustScore: 1.0, passwordHash }));
  const burstTargets = recentListings.filter((_, i) => i % 11 === 5).slice(0, 11);
  for (const [i, listing] of burstTargets.entries()) {
    const submission = await dataSource.getRepository(PriceSubmission).save({
      userId: rafi.id, listingId: listing.id, price: Math.round(Number(listing.currentPrice) * 0.99), observedAt: new Date(Date.now() - (50 - i * 4) * 60_000), status: SubmissionStatus.Pending, referenceMedian: Number(listing.currentPrice), deviation: 0.01, confirmScore: 0, disputeCount: 0, note: null,
    });
    await evidenceFor(submission.id);
  }
  const burstFlag = await anomaly.checkBurst(rafi.id);

  // ---------- P3: two accounts that keep confirming each other ----------
  const kamal = await users.save(users.create({ name: 'Kamal Hossain', email: 'kamal@brandtruth.test', role: UserRole.Customer, trustScore: 1.0, passwordHash }));
  const jamal = await users.save(users.create({ name: 'Jamal Hossain', email: 'jamal@brandtruth.test', role: UserRole.Customer, trustScore: 1.0, passwordHash }));
  const pairTargets = recentListings.filter((_, i) => i % 13 === 7).slice(0, 4);
  for (const [i, listing] of pairTargets.entries()) {
    const [author, voter] = i % 2 === 0 ? [kamal, jamal] : [jamal, kamal];
    const submission = await dataSource.getRepository(PriceSubmission).save({
      userId: author.id, listingId: listing.id, price: Math.round(Number(listing.currentPrice) * 0.9), observedAt: new Date(Date.now() - (30 + i) * 3600_000), status: SubmissionStatus.Pending, referenceMedian: Number(listing.currentPrice), deviation: 0.1, confirmScore: 1, disputeCount: 0, note: null,
    });
    await evidenceFor(submission.id);
    await dataSource.getRepository(VerificationVote).save({ submissionId: submission.id, voterId: voter.id, decision: VoteDecision.Confirm, weight: 1 });
  }
  const collusionFlags = await anomaly.checkCollusion(kamal.id);

  // ---------- P6: decided cases, an appeal waiting for a different moderator ----------
  const disputed = async (author: User, listing: Listing, factor: number, kind: FlagKind) =>
    dataSource.transaction(async (m) => {
      const price = Math.round(Number(listing.currentPrice) * factor);
      const submission = await m.save(
        m.create(PriceSubmission, { userId: author.id, listingId: listing.id, price, observedAt: new Date(Date.now() - 2 * DAY_MS), status: SubmissionStatus.Pending, referenceMedian: Number(listing.currentPrice), deviation: Math.abs(1 - factor), confirmScore: 0, disputeCount: 2, note: 'Price on the receipt.' }),
      );
      await m.save(m.create(Evidence, { submissionId: submission.id, kind: 'receipt', originalName: 'receipt.png', storedName: 'seed-receipt.png', mimeType: 'image/png', sizeBytes: 68 }));
      await m.save(m.create(VerificationVote, { submissionId: submission.id, voterId: tahmid.id, decision: VoteDecision.Dispute, weight: tahmid.trustScore }));
      return outcome.sendToModeration(m, submission, kind === FlagKind.Dispute ? 'Disputed by 2 community members.' : 'Price is 65% away from the verified median.', kind, 2, null);
    });
  const nabilaFlag = await disputed(nabila, recentListings[21], 0.86, FlagKind.Dispute);
  await moderation.decide(session(moderator), 'dispute', nabilaFlag.id, { decision: 'reject', reason: 'Receipt is from a different store branch than the one listed.' });
  const rahimFlag = await disputed(rahim, recentListings[42], 0.35, FlagKind.PriceOutlier);
  await moderation.decide(session(moderator), 'price_outlier', rahimFlag.id, { decision: 'reject', reason: 'Receipt shows a bundle price, not the single item.' });
  const nabilaAction = await dataSource.getRepository(ModerationAction).findOneOrFail({ where: { subjectUserId: nabila.id }, order: { id: 'DESC' } });
  await appeals.create(session(nabila), nabilaAction.id, { reason: 'The receipt is from the listed store; the branch name is printed at the bottom.' });

  // ---------- P5: forecasts for every variant with 30+ observations ----------
  const forecasts = await forecast.refreshAll(session(admin) as { id: number; role: string });

  // ---------- P7: an earlier data export ----------
  await new PrivacyService(dataSource, audit).export(rahim.id);

  const health = await new AdminHealthService(dataSource, undefined, audit).health();
  const openFlags = await dataSource.getRepository(ModerationFlag).count({ where: { kind: In([FlagKind.Burst, FlagKind.Collusion, FlagKind.Anomaly, FlagKind.Match]) } });
  console.log('Platform (P1–P9):', {
    listingImport: imported.summary,
    anomalyFlag: anomalyFlag?.id ?? 'none',
    burstFlag: burstFlag?.id ?? 'none',
    collusionFlags: collusionFlags.length,
    p3AndMatchFlags: openFlags,
    forecasts,
    coverage: health.coverage,
    auditChain: health.auditChain?.valid,
  });
}
