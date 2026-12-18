# BrandTruth: what changed in C1–C3 and C6–C9 (14 Dec 2026)

Before you run anything: **run `npm run seed` again.** The concern statuses and the review table changed, so the old `brandtruth.sqlite` will not start. Then `npm test`, `npm run start:server`, `npm run start:client`. The step-by-step demo is in `DEMO.md`; every rule is listed in `README.md` under "C1–C3, C6–C9 rules". Every number (90 days, 5 points, 15 minutes, 5 days…) is in `src/common/rules.config.ts`.

How each feature is split (MVC):
- **Model** = `src/entities/*.ts`
- **Controller** = `<feature>/<feature>.controller.ts`, which only reads the request and calls a service
- **Service** = `<feature>/*.service.ts`, which talks to the database
- **Pure rules** = `src/common/*.ts`: no database, unit-tested
- **View** = `frontend/src/features/*View.tsx`

## Mubtasim: C1 Search & C2 Price history
- **Where:** `src/catalog/` (CatalogController, CatalogService, PriceAnalyticsService), `src/common/price-analytics.ts`, `src/common/price-normalization.service.ts`, `frontend/src/features/CatalogView.tsx` + `PriceChart.tsx`.
- **C1:** new region and min/max price filters. All filters combine. Results are sorted cheapest first **per kg / litre / piece** (`PriceNormalizationService.perUnitPrice`), so a 5 kg bag and a 1 kg bag compare fairly. You can also sort by pack price or by name. Each price shows Verified/Unverified and a Stale badge (older than 14 days online or 30 days in a shop). There is a "no results" message, and an unknown product gives a 404 instead of quietly showing product 1. I also fixed a bug where "ml" was read as litres.
- **C2:** the badge compares today's cheapest verified price with the **90-day 25th/75th percentile** of the same pack size: Good / Fair / High, or "Not enough data" below 5 verified prices. The chart shows verified prices per channel (30 or 90 days) with low/mean/high.
- **Discrepancy to know for the viva:** the SRS says 90-day percentiles, but your study guide says 30 days "closer to low". We followed the SRS. 30 days is still a chart option.

## Ifdita: C3 Fake discount checker
- **Where:** `src/discount/` (DiscountController, DiscountService), rule in `src/common/discount-check.service.ts`, `frontend/src/features/DiscountView.tsx`.
- Only **verified** prices from the **last 30 days** count. Rows without a verified flag no longer count. Fewer than **5** gives "Insufficient data". "Was" above the 30-day high gives "Inflated", with the store, date and channel of that high as evidence. Otherwise "Genuine".
- You now pick the product (and pack size). The old page always checked product 1. An unknown product gives a 404.
- **Listed promotions (added later on 14 Dec):** a new `Promotion` table stores a store's "Was X, Now Y" banner for one pack at one store, with start and end dates. `src/discount/promotion.service.ts` judges each one with the same rule, against the verified prices of the 30 days **before the promotion started**. The seed adds 10 running promotions (5 inflated, 5 genuine) and 2 that have ended. The checker page lists them with their verdicts. Moderators and brand accounts (their own products only) can add more with `POST /api/promotions`.

## Rafid: C6 Watchlist alerts
- **Where:** `src/watchlist/` (WatchlistController, WatchlistAlertService with the cron job), `src/notification/` (NotificationService, MailService), rule in `src/common/watchlist.service.ts`, `frontend/src/features/WatchlistView.tsx`.
- An alert has a target price **or** a % drop. A **cron job runs every 15 minutes** (`@Cron`) and uses **verified prices only**. An alert fires once, creates an in-app notification (email too if SMTP is set in `.env`), and re-arms when the price goes back above the threshold. You can edit, pause/resume and delete alerts.
- **Bug fixed:** % alerts used `targetPrice!`, which was empty. They now use the price at the time the alert was set (`baselinePrice`).
- Demo: a moderator can press "Run the 15-minute check now".

## Rafid: C7 Concerns
- **Where:** `src/concern/` (ConcernController, ConcernService with an hourly cron job), rules in `src/common/engagement-rules.ts`, `frontend/src/features/ConcernsView.tsx`.
- States: **Open → Responded** (brand reply) **→ Resolved** (customer or moderator). A concern that stays **Open** for **5 days** with no brand reply becomes **Escalated**.
- Brand accounts only see their own brand's products. They see "Customer #C-0001" and never the customer's name. Emails and phone numbers are removed from what the brand sees. The customer can rate the brand's reply 1–5.
- The seed links `brand@brandtruth.test` to Samsung.

## Rafid: C8 Reviews
- **Where:** `src/review/` (ReviewController, ReviewModerationController, ReviewService), `frontend/src/features/ReviewsPanel.tsx` + `ReviewReportsPanel.tsx`.
- **One review per user per product** (unique index). Posting again edits your review. The rating must be a whole number 1–5 (DTO). The product page shows the average and the 1–5 star bars.
- **Report** sends a review to the moderator queue. The moderator keeps it or removes (hides) it. Hidden reviews don't count in the average.
- **Sentiment (added later on 14 Dec):** the Python service now has `POST /api/sentiment`, a **Multinomial Naive Bayes** classifier in `python-service/sentiment.py`. It is trained when the service starts, on 70 labelled review sentences in `python-service/data/sentiment_train.csv`. It uses only the Python standard library, handles negation ("not good"), and has its own tests in `python-service/test_sentiment.py`. NestJS calls it through `src/review/sentiment.client.ts` (the SRS "MlClient"). If Python is offline, it falls back to the keyword rules in `src/common/sentiment-rules.ts`. Each review stores its label and where the label came from. The product page shows positive / neutral / negative counts. Brand accounts see an anonymous per-product sentiment table on their Concerns page (`GET /api/reviews/insights`). Start Python before `npm run seed` to get ML labels on the seeded reviews.

## Rafid: C9 Smart basket
- **Where:** `src/basket/` (BasketController, BasketService), optimizer in `src/common/basket.service.ts` (class `BasketOptimizerService`), `frontend/src/features/BasketView.tsx`.
- Build a basket from real products, then **save, reload, edit and delete** it (`Basket` / `BasketItem` tables).
- **Bug fixed:** the delivery fee was charged once per item. It is now charged **once per store**. The split plan tries every combination of stores and keeps the cheapest. Items with no verified price are flagged and left out.

## Tests
52 NestJS tests and 5 Python tests pass. These include the SRS §8 cases (2×500 g vs 1 kg; Was 1,500 / Now 1,100; target 950 with unverified 890 and verified 920; 5-day escalation; edit-not-duplicate review; 4-item / 3-store basket). `src/engagement.integration.spec.ts` runs the C6–C9 services against a real in-memory database.

The `member-*` folders were not updated. They are old copies of files and are not compiled.
