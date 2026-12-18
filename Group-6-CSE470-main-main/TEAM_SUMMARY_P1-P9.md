# BrandTruth: what was added for P1–P9, the platform and intelligence features (14 Dec 2026)

Before you run anything: **run `npm run seed` again.** There are 6 new tables (`match_candidates`, `price_forecasts`, `moderation_actions`, `appeals`, `data_requests`, `audit_logs`) and new columns (`active` on categories, units, regions, channels and stores; `deletedAt` on users; `kind`, `severity`, `subjectUserId`, `relatedUserId`, `matchCandidateId`, `details` on moderation flags), so the old `brandtruth.sqlite` will not match. Then `npm test` (125 tests), `npm run start:server`, `npm run start:client`. The Python service (`npm run start:python`) is optional: every model has a TypeScript fallback that gives the same answers. The step-by-step demo is in `DEMO.md` under "P1–P9"; every number is in `src/common/rules.config.ts`.

Same MVC split as the C and B features:
- **Model** = `src/entities/governance.entities.ts` (MatchCandidate, PriceForecast, ModerationAction, Appeal, DataRequest, AuditLog) plus the new columns above
- **Controller** = `<feature>/<feature>.controller.ts`, only reads the request and calls a service
- **Service** = `<feature>/*.service.ts`, talks to the database
- **Pure rules** = `src/common/matching-rules.ts`, `anomaly-rules.ts`, `forecast.ts`, `trust-levels.ts`, `reconciliation.ts`, `audit-chain.ts` (no database, unit-tested in `platform-rules.spec.ts`)
- **ML** = `python-service/matching.py`, `anomaly.py`, `forecast.py` (stdlib only), called through `src/ml/ml.client.ts` with a short timeout
- **View** = `frontend/src/pages/platform/*Page.tsx`, `frontend/src/pages/ModerationPage.tsx`, `frontend/src/features/PlatformPanels.tsx`

## Shared pieces every P feature uses
- **MlClient** (`src/ml/ml.client.ts`): one place that calls the Python service. A call that fails or takes too long returns `null`, and the service uses the TypeScript rule instead (NFR-7). `ML_DISABLED=true` switches Python off (tests and the seed use it).
- **AuditService** (`src/audit/`): any service calls `audit.record(...)` inside its own transaction, so the log entry is saved or rolled back with the change. It is global, so every module can use it.
- **OutcomeModule** (`src/submission/outcome.module.ts`): "verify", "reject" and "send to moderation" for a submission, shared by C4, C5, P3 and P6 without circular imports.
- **Sidebar:** new pages in **Shop** (Unit price calculator), **Community** (Reputation, Decisions & appeals, Privacy centre) and **Platform** (Admin dashboard, Moderation, Product matching, Master data, Audit log, ML services).

## P1 Cross-catalog product matching (ML)
- **Where:** `src/matching/`, rules in `src/common/matching-rules.ts`, Python `python-service/matching.py`, page `MatchingPage.tsx`.
- An exact, valid **GTIN** match is linked straight away. Otherwise **similarity = 0.5 × title + 0.2 × brand + 0.3 × specs** (title = trigram cosine after normalising units like "8 GB" → "8gb"; specs = overlap of the numbers; × 0.7 when model codes differ, so A05 never matches A15).
- **≥ 0.85** links automatically, **0.60–0.85** goes to the moderation console, **< 0.60** creates a new product (needs an active category and a brand).
- Moderators import store listings (CSV or rows). A linked listing gets an **unverified** "import" price until the community confirms it.
- **Precision is measured** on `python-service/data/match_pairs.csv` (288 labelled pairs, 144 matches): precision 100 %, recall 100 %, 53 pairs sent to review. Both engines report it at `GET /api/matching/evaluation`.

## P2 Price normalization & online-offline reconciliation
- **Where:** `src/common/price-normalization.service.ts` (`parsePack`, `normalizeOffer`), `src/common/reconciliation.ts`, `src/catalog/channel-gap.service.ts`, page `CalculatorPage.tsx` and the **Online vs in-store** tab on the product page.
- One price per kg / litre / piece after adding **5 % VAT** (when the shelf price excludes it), the **delivery fee**, and splitting **multipacks** ("2 x 500 g"). Different kinds of unit (g vs litre) are **rejected with a message** (400).
- **Channel gap** = in-store median in a region − online median (online stores deliver nationwide, delivery fee included), from each store's newest verified price in the last 30 days.

## P3 Suspicious price & manipulation detection (ML)
- **Where:** `src/anomaly/`, rules in `src/common/anomaly-rules.ts`, Python `python-service/anomaly.py`.
- **Outlier:** z-score of the new price against the last 30 days of verified prices, flagged when **|z| > 3** (Python also runs an isolation forest, flag when the score > 0.7). Needs 5+ verified prices.
- **Burst:** more than **10 submissions in any 60 minutes** from one account.
- **Collusion:** two accounts that confirmed each other's submissions **3+ times** in total (both directions).
- Checked on every submission and vote, and by an **hourly cron job**. Every flag goes to the P6 queue with a severity; an open flag is never duplicated.

## P4 Contributor & source trust scoring
- **Where:** `src/reputation/`, rules in `src/common/trust-levels.ts` and `src/common/trust.service.ts`, page `ReputationPage.tsx`.
- **Formula:** new accounts start at **1.0**; +0.2 verified, −0.3 rejected, +0.3 back when a rejection is overturned, −0.5 confirmed manipulation; always kept between 0.2 and 3.0. **Your vote weight is exactly your stored score** (C5).
- **Levels:** Restricted < 0.6 ≤ Newcomer < 1.2 ≤ Contributor < 2.0 ≤ Trusted < 2.6 ≤ Guardian. **Badges:** first verified price, 10 verified, accurate reporter, community verifier, sharp eye.
- Customers see levels on the Verify feed, the "Why verified?" panel and the leaderboard. **Stores** get a reliability score = (confirmed + 1) / (confirmed + unconfirmed + 2): High ≥ 80 %, Medium ≥ 60 %.

## P5 Price forecast (ML)
- **Where:** `src/forecast/`, rules in `src/common/forecast.ts`, Python `python-service/forecast.py`, **Forecast** tab on the product page.
- Holt's linear exponential smoothing (α 0.3, β 0.1) on the daily median of verified prices. Outlook in 14 days: **likely to drop / stable (±2 %) / likely to rise**.
- **Only variants with 30+ verified observations** get one; others say "not enough data".
- **Backtest:** the last 14 days are hidden and predicted; the error is **MAPE**. On the seeded data: average 3.4 %, median 2.9 % over 262 variants (both engines agree).
- Refreshed by a **daily cron job at 02:30** and by the admin's "Refresh forecasts" button.

## P6 Moderation & dispute console
- **Where:** `src/moderation/` (`moderation.service.ts`, `appeal.service.ts`), page `ModerationPage.tsx`, customer page `MyDecisionsPage.tsx`.
- **One queue:** flagged prices, disputed verifications, suspicious accounts, unclear matches, reported reviews and escalated concerns, sorted by **severity, then age**.
- **Every decision needs a reason** (5+ characters) and is saved as a `ModerationAction`, written to the audit log, sent to the person affected, and applied to the record and to trust in one transaction.
- **Appeals:** the person affected can appeal once, within **14 days**. The moderator who made the decision **cannot decide the appeal** (403); a different moderator or an admin upholds or overturns it. Overturning restores the record (a rejected price becomes verified, a removed review comes back) and returns the trust penalty.

## P7 Privacy & anonymization
- **Where:** `src/privacy/`, `src/common/privacy-rules.ts`, page `PrivacyPage.tsx`.
- Brands only see aggregates of **5+ customers** ("suppressed" otherwise, B5/B8), and customer text reaches brands with **emails and phone numbers stripped**.
- **Data export:** one JSON file with everything about the user (`GET /api/privacy/export`).
- **Delete account** (password + typing DELETE): name and email are replaced ("Deleted user #id"), alerts / baskets / notifications are deleted, review and concern text is scrubbed, but **price submissions, votes and verified prices stay**. The user is signed out. Each request is logged in `data_requests`.

## P8 Price provenance & audit trail
- **Where:** `src/provenance/`, `src/audit/`, `src/common/audit-chain.ts`, page `AuditLogPage.tsx` and the **Why verified?** button on every price row.
- The panel shows the full path: submission with evidence (submitter by level, not name), each vote with the voter's level and weight, moderator steps and reasons, brand feed or listing import, the store's reliability and the audit entries.
- **Audit entries cannot be edited or deleted in the app:** there is no update/delete route, the entity and a TypeORM subscriber throw on update or remove, and each entry stores the **SHA-256 hash of the previous one**, so a change made directly in SQL is found by "Verify hash chain".
- Admins filter the log by **user, entity, action and date**.

## P9 Admin dashboard & master data
- **Where:** `src/admin/` (`admin-health.service.ts`, `master-data.service.ts`, `admin-users.service.ts`), pages `AdminDashboardPage.tsx`, `MasterDataPage.tsx`.
- **Health metrics** are plain database counts: coverage (variants with a verified price in 30 days), verification rate, open flags by kind, review reports, escalated concerns, open appeals, pending brand applications, activity, Python status, audit chain status.
- Admins add, edit, **deactivate** and (only while unused) delete categories, units, regions, channels and stores. **Forms only accept active master data** (submissions, price feed, listing import, new stores). A **deactivated store disappears from new submissions but keeps its history**.
- Admins switch users between customer and moderator, with a reason (never their own role). Every change is audited.

## Changes to existing code
- `ModerationFlag.submissionId` is now optional (account and match flags have no submission). The old moderator queue (`/api/moderation/queue`) and the review-report routes (`/api/moderation/review-reports`) are replaced by the console (`/api/moderation/cases`); `POST /api/moderation/flags/:id/resolve` still works but now needs a `note`.
- C4 submissions also run the P3 outlier check and reject deactivated stores; C5 votes run the collusion check and the feed shows the submitter's level.
- B2 feed uploads and B1 approvals write audit entries; brand catalog forms only list active categories, units, channels and stores.
- **Removed:** the store scraper (`/api/python/scrape` and the Python `/api/scrape-store`). It returned made-up data and is not in the SRS; store listings now enter through P1 matching. The "Data services" page is now **ML services**.

## Tests
125 tests pass (83 before). `src/common/platform-rules.spec.ts` has 22 tests for the pure rules (matching thresholds and precision on the labelled set, VAT / multipack / unit mismatch, channel gap, z-score, burst of 11 vs 10, collusion, trust levels and clamping, badges, Holt forecast and MAPE, hash chain tampering). `src/platform.integration.spec.ts` (20 tests) runs P1–P9 against an in-memory database: GTIN auto-match / review / new product, a moderator settling a match, outlier / burst / collusion flags in one severity-sorted queue, the same moderator refused on an appeal and another overturning it (trust restored), forecasts only with 30+ observations, export and delete keeping price data, audit rows that cannot be changed, the "Why verified?" path, a deactivated store refusing submissions, health metrics equal to database counts, and role changes. Python: `cd python-service && python -m unittest` (16 tests).
