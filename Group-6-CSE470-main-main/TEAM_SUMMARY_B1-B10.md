# BrandTruth: what was added for B1–B10, the brand and enterprise features (14 Dec 2026)

Before you run anything: **run `npm run seed` again.** There are 15 new tables and new columns, so the old `brandtruth.sqlite` will not match. Then `npm test` (83 tests), `npm run start:server`, `npm run start:client`. Start the Python service first (`npm run start:python`) if you want ML sentiment labels in the seed. The step-by-step demo is in `DEMO.md` under "B1–B10"; every number is in `src/common/rules.config.ts` and `src/common/billing-rules.ts`.

Same MVC split as the C features:
- **Model** = `src/entities/brand.entities.ts` (applications, invites, plans, subscriptions, payments, invoices, exports) and `src/entities/intelligence.entities.ts` (price feed, official prices, competitor tracks, MAP rules and violations, demand events, order uploads)
- **Controller** = `<feature>/<feature>.controller.ts`, only reads the request and calls a service
- **Service** = `<feature>/*.service.ts`, talks to the database
- **Pure rules** = `src/common/*.ts` (no database, unit-tested in `brand-intelligence-rules.spec.ts`)
- **View** = `frontend/src/pages/brand/*Page.tsx`

## Shared pieces every B feature uses
- **Who is on a brand team:** a user has a `brandId` and the role `brand_admin` or the new `brand_analyst`. `BrandGuard` (`src/brand-access/brand.guard.ts`) reads the user and the brand **from the database on every request**, so a brand approved a minute ago works at once and a removed analyst loses access at once. It refuses brands that are not verified. Routes marked `@BrandAdminOnly()` give analysts a 403.
- **Plan limits:** `PlanService` (`src/brand-access/plan.service.ts`) checks the Free / Pro limits on the server before an upload, a new competitor or an export.
- **Demand signals:** searches, product views, watchlist adds and alerts are now logged as `DemandEvent` rows with a one-way hashed customer key (`src/analytics/`). B5, B7 and B9 read them.
- **Privacy rule:** any number that covers fewer than **5** distinct customers is replaced by "suppressed" (`src/common/privacy-rules.ts`).
- **Sidebar:** a new **Brand** group with 10 pages, shown only to brand teams. Customers see **For brands** (apply / accept an invite). Admins see **Brand approvals**.

## B1 Brand verification & team workspace
- **Where:** `src/brand-account/`, rules in `src/common/brand-rules.ts`, pages `BrandAccountPage.tsx`, `BrandApprovalsPage.tsx`, `WorkspacePage.tsx`.
- A customer applies with the brand name, official domain, a work email **on that domain** (free mail like gmail is refused) and the **trade licence file** (PDF or image). Status is **Submitted → Approved or Rejected**. An admin must give a reason to reject; a decided application cannot be decided again.
- Approving marks the brand verified, makes the applicant its Brand Admin and starts the Free plan. Only verified brands get past `BrandGuard`.
- The Brand Admin invites analysts by email. Invites **expire after 72 hours** and can be revoked. Only the invited email can accept. Analysts can see every Brand page but cannot change the catalog, plan or team.

## B2 Catalog & official price feed
- **Where:** `src/brand-catalog/`, rule in `src/common/price-feed-rules.ts`, page `CatalogFeedPage.tsx`.
- Variants now have **SKU** (unique), **GTIN** and **MSRP**. The Brand Admin can add products and variants.
- The price feed is a CSV (`sku, channel, store, price`). Every row is checked on its own and the upload returns a **row-by-row report** (imported / updated / unchanged / rejected with the reason). Uploading again **updates** the same official price; it never makes a duplicate.
- Shoppers see these prices with a **Brand-declared** badge on the product page. A later verified seller price replaces it again.

## B3 Competitor benchmarking
- **Where:** `src/benchmark/`, rule in `src/common/benchmark-rules.ts`, page `CompetitorsPage.tsx`.
- **Price index = your average verified price ÷ competitors' average × 100**, per channel and overall, over 30 / 90 / 180 days, with a weekly gap chart. Above 100 means you are more expensive.
- Suggested equivalents come from the same category with the closest price per unit. The number of tracked competitors is **capped by the plan** (Free 3, Pro 25).

## B4 MAP / price compliance monitoring
- **Where:** `src/compliance/`, rule in `src/common/map-rules.ts`, page `CompliancePage.tsx`.
- A rule per variant: minimum advertised price and/or MSRP. An **hourly cron job** (and a "Check now" button, and every price feed upload) compares **verified seller prices** with the rules. The brand's own declared prices never count.
- Violations go **New → Acknowledged → Resolved**. The same listing breaking the same rule is **never listed twice** while open. Every team member gets a notification for new violations. Filter by status, channel, region and rule.

## B5 Market trend & demand dashboard
- **Where:** `src/market-trends/`, page `TrendsPage.tsx`.
- Per category: price change over the period and demand counts (searches, views, watchlist adds, alerts). Weekly charts. Filters for dates, region and category. **CSV export** (counts against the plan's monthly exports).
- Only aggregates, and anything under 5 customers is suppressed.

## B6 Gateway product identification
- **Where:** `src/gateway/`, rule in `src/common/gateway-score.ts`, page `GatewayPage.tsx`.
- The brand uploads orders as CSV: `customer_id` (must already be a **SHA-256 hash**), `sku`, `date`, `amount`. The page can hash raw ids in the browser before sending. The server hashes again with a secret (`HASH_PEPPER`), so **no raw id is ever stored**; raw emails or ids are rejected.
- **Score = share of first purchases × 90-day repeat rate × normalised average follow-on spend.** The page shows the top 10 and which products those customers bought next.

## B7 Promotion performance & honesty pre-check
- **Where:** `src/brand-promotion/`, rule in `src/common/promotion-performance.ts`, page `PromotionsPage.tsx`.
- Before saving, the promotion is checked with **the same rule as C3**. If it would be "Inflated", saving stops with a warning; the admin must confirm to save anyway (that is recorded).
- The report compares **before / during / after** windows of the same length: average verified price, views, watchlist adds, demand per day, reviews, rating and concerns, with % change.

## B8 Sentiment & perception insights
- **Where:** `src/brand-sentiment/`, themes in `src/common/themes.ts`, page `SentimentPage.tsx`.
- Labels come from the **Python Naive Bayes service** (keyword rules if it is offline). Concerns now get a label too. Monthly trend, themes (price, delivery, quality, …), how customers talk about price, and a per-product table.
- **No names**; emails and phone numbers are removed from quotes; groups under 5 customers are hidden.

## B9 What-if pricing simulator
- **Where:** `src/pricing-simulator/`, rule in `src/common/elasticity.ts`, page `SimulatorPage.tsx`.
- Fits a **log-log regression** (ln demand = a + e × ln price) on 26 weeks of history; **e is the price elasticity**. Demand is either BrandTruth demand signals or the brand's uploaded sales (B6). Shows predicted demand and revenue at the new price, and a curve.
- Warns when there are **fewer than 10** data points (and when the fit is weak).

## B10 Subscription plans
- **Where:** `src/billing/`, rules in `src/common/billing-rules.ts`, page `BillingPage.tsx`.
- **Free:** 3 competitors, 200-row / 100 KB uploads, 2 exports a month. **Pro (৳4,900/month):** 25 competitors, 5,000 rows / 2 MB, 100 exports. Limits are checked **on the server**.
- Upgrading needs a **sandbox card payment**. A failed payment leaves the plan unchanged; a successful one changes the plan and creates an **invoice** (`BT-INV-2026-0001`, …). Test cards: `4242 4242 4242 4242` works, `4000 0000 0000 0002` is declined, `4000 0000 0000 9995` has insufficient funds. Only the last 4 digits are stored.

## Changes to existing code
- `User.role` has `brand_analyst`. `/api/auth/me` refreshes the session role if it changed in the database (needed after approval or accepting an invite).
- `Brand` has `verified`, `officialDomain`, `verifiedAt`; `ProductVariant` has `sku`, `gtin`, `msrp`; `Listing` remembers where its current price came from (`lastSource`); `Concern` stores a sentiment label; `Promotion` stores the brand and its pre-check result.
- Search, product page and watchlist now log demand events. Concerns are labelled by the sentiment service; analysts can read concerns but only the Brand Admin replies.
- **Bug fixed:** `npm run seed` crashed when the Python service was running, because the service labels at most 200 texts per request and there are now more reviews. The seed and `SentimentClient` now send them in batches of 200.

## Tests
83 tests pass (52 before). `src/common/brand-intelligence-rules.spec.ts` has 25 tests for the pure rules, including a hand-worked gateway score, a price index of 105 and recovering an elasticity of −2. `src/brand.integration.spec.ts` runs the brand services against an in-memory database: approval needs a reason to reject, expired invites are refused, re-uploading a feed updates instead of duplicating, a MAP breach is listed once however many scans run, a declined card leaves the plan on Free, and Free limits are enforced.
