# BrandTruth demo walkthrough

## C1 – Unified Product Search & Price Comparison
1. Open **Search & Compare**. Results are sorted cheapest first by price per kg / litre / piece.
2. Search "rice", pick category **Rice & Grains**: a 5 kg bag and a 1 kg bag are compared per kg.
3. Combine filters: category **Mobile Phones**, region **Chattogram**, min 20000, max 40000, **Verified only**.
4. Search "zzzz": a clear "No products match" message. Open `/api/products/nope`: 404.
5. In the product panel, rows show Verified / Unverified and a **Stale** badge (older than 14 days online, 30 days in a shop).

## C2 – Price History & Buy Timing Indicator
1. Click a product. The **Buy timing** badge compares today's cheapest verified price with the 90-day P25 / P75: Good (≤ P25), Fair, High (≥ P75) or Not enough data (< 5 verified prices).
2. The chart shows verified prices per channel; switch **30 days / 90 days** and the pack size. The dashed lines are P25 and P75.
3. The table under the chart gives low / mean / high per channel.

## C3 – Fake Discount Checker
1. Open **Fake Discount Checker**, find "Galaxy A15", choose a pack size.
2. Enter a "was" price above the 30-day verified high: **Inflated**, with the store, date and channel of that high.
3. Enter a "was" price below it: **Genuine**. Fewer than 5 verified prices in 30 days gives **Insufficient data**.
4. Scroll to **Promotions running now**: 10 seeded store promotions, each judged against the verified prices of the 30 days before it started (5 Inflated "mega sales", 5 Genuine "weekly offers"). Click a row to see the evidence.
5. A moderator or the Samsung brand account can add a promotion with `POST /api/promotions` (brand accounts only for their own products).

## C4 – Price Submission with Evidence
1. Log in as `nabila@brandtruth.test` (password `BrandTruth@123`).
2. Open **Submit Price (C4)**, pick a product, store, price and date, and attach a photo or receipt (JPEG/PNG/WEBP/PDF, max 5 MB).
3. Submit the same product and store again: the 24-hour duplicate guard rejects it.
4. Submit a price far below the usual price (e.g. 30% of it): it is auto-flagged and goes to the moderator queue.
5. Check the **My Submissions** table under the form.

## C5 – Community Verification
1. Log in as `farhana@brandtruth.test` (trust 2.2).
2. Open **Verification Feed (C5)**. Confirm the first item (score 1.4): 1.4 + 2.2 = 3.6 ≥ 3.0, so it becomes Verified.
3. Try to vote on your own submission or vote twice: both are blocked.
4. Dispute the item that already has one dispute: two disputes send it to moderation.
5. Log in as `moderator@brandtruth.test`, open **Moderation**, approve or reject with a reason. The submitter's trust changes by +0.2 / -0.3 (see P6 below).

## C6 – Watchlist & Price-Drop Alerts
1. Log in as `nabila@brandtruth.test`. Open a product and press **Arm alert** (target price or % drop).
2. Open **Alerts**: edit, pause / resume or delete an alert.
3. Log in as `moderator@brandtruth.test`, open **Alerts**, press **Run the 15-minute check now** (the cron job runs every 15 minutes anyway).
4. Back as Nabila: the Galaxy M34 alert is **Triggered** and a notification appears. It does not fire again until the price goes back above the target. Unverified prices never trigger an alert.
5. Email copies are sent only if `SMTP_HOST` is set in `.env`.

## C7 – Concern Resolution
1. As Nabila, open a product and **Send concern** to the brand.
2. Log in as `brand@brandtruth.test` (Samsung). **Concerns** lists only Samsung products, with "Customer #C-000x" instead of names and phone numbers removed.
3. Reply as the brand: Open → **Responded**. The customer gets a notification and can rate the reply 1–5 and mark it Resolved. The brand cannot resolve.
4. As the moderator press **Run the 5-day escalation now**: concern #2 (6 days old, no reply) becomes **Escalated** (an hourly cron job does this automatically).

## C8 – Reviews & Ratings
1. Open any product: average rating and the 1–5 star bars.
2. Post a review, then post again: your existing review is edited (one per user per product). Ratings outside 1–5 are rejected.
3. Start the Python service (`npm run start:python`) before seeding or reviewing: each review gets a **positive / neutral / negative** badge from the Naive Bayes model. With Python stopped, the badge comes from the keyword fallback (hover to see which).
4. Log in as `brand@brandtruth.test` and open **Concerns**: below the threads is the anonymous sentiment table for Samsung products.
5. **Report** someone else's review. As the moderator, open **Moderation** (filter "Reported review") and keep or remove it with a reason. Removed reviews leave the average.

## C9 – Smart Basket Optimizer
1. Open **Smart Basket**. Guests see a demo basket.
2. Find products and add pack sizes, set quantities, press **Optimize**.
3. Plan A = cheapest single store, Plan B = cheapest set of stores. Each store's delivery fee is counted once. Items without a verified price are flagged and left out.
4. Logged in, **Save basket**, then **Load** it later (Nabila has a saved "Baby care shop" basket); prices are re-read every time.

# B1–B10 – Brand and enterprise features

Run `npm run seed` first (start `npm run start:python` before it for ML sentiment labels). Every account's password is `BrandTruth@123`. The Brand tools are in the **Brand** group of the sidebar, shown only to brand teams.

## B1 – Brand Verification & Team Workspace
1. Log in as `pran@brandtruth.test` and open **For brands**: the Pran application is waiting for review. (A new customer can fill in the form: the work email must be on the official domain, a gmail address is refused, and the trade licence file is required.)
2. Log in as `admin@brandtruth.test`, open **Brand approvals**. Open **View trade licence**. Press **Reject** with an empty reason: not allowed. Press **Approve**.
3. Log back in as Pran: the **Brand** group appears and **Workspace** shows Pran as verified, Brand Admin, Free plan. The **Rejected** tab (as admin) shows Walton's rejection with its reason.
4. Log in as `farhana@brandtruth.test`, open **For brands**, **Accept and join** the Samsung invite: she becomes a Brand Analyst and lands on the Samsung workspace.
5. As `brand@brandtruth.test` (Samsung Brand Admin) the workspace lists the team and invites; the old invite shows **Expired** (72 hours). Invite a new email, copy the link, revoke it.
6. As `analyst@brandtruth.test`, every Brand page opens read-only, with a notice; invite, upload and plan buttons are hidden and the API answers 403.

## B2 – Catalog & Official Price Feed
1. As `brand@brandtruth.test`, open **Catalog & price feed**: every Samsung variant has a SKU, GTIN and MSRP. **Edit** one, or add a product or variant.
2. **Price feed upload → Template** downloads a CSV. Upload a file with good and bad rows, e.g.
   ```
   sku,channel,store,price
   SAM-0001-1,brand website,,12199
   SAM-0002-1,online marketplace,Daraz,19000
   BAD-1,online marketplace,Daraz,100
   ```
   The row report shows imported / updated and the reason for each rejected row. Upload the same file again: rows are **updated / unchanged**, never duplicated (**Official prices** count stays the same).
3. Log out and search "Galaxy A05": the Samsung Bangladesh Online row has a **Brand-declared** badge.

## B3 – Competitor Benchmarking
1. Open **Competitors**. Galaxy A05 has index **116** (16% more expensive than Walton Primo NX5). Switch 30 / 90 / 180 days.
2. The bar chart shows the index per channel against the 100 line; the line chart shows the weekly gap.
3. Free allows 3 tracked competitors and all 3 are used: the **Track** buttons are disabled and the API refuses a 4th. Upgrade (B10) and track one more.

## B4 – MAP Monitoring
1. Open **Price compliance**: 3 New, 1 Acknowledged, 1 Resolved. Filter by channel and region.
2. **Acknowledge** one with a note, then **Resolve** it. A Resolved violation cannot move back.
3. **MAP rules** tab: edit a rule (e.g. raise A55's MAP above its cheapest seller price) and press **Check now**: a new violation appears, the team gets a notification (bell icon), and pressing **Check now** again does not duplicate it.

## B5 – Market Trend & Demand Dashboard
1. Open **Market trends**: totals, weekly demand, price index and a table per category.
2. Change dates, region and category; numbers update. A narrow filter that covers fewer than 5 customers shows **<5 customers** instead of a number.
3. **Export CSV** downloads the table. Free allows 2 exports a month; the third is refused with a message.

## B6 – Gateway Product Identification
1. Open **Gateway products**: 1,434 orders from 998 hashed customers. Galaxy A05 ranks first (30% of first purchases, 62.5% repeat within 90 days), leading to the Fit3 and Buds FE.
2. **Sample** downloads an example file. Untick "Hash raw customer ids in my browser" and upload it: the row with a raw email is rejected ("must be a SHA-256 hash"). With the box ticked the browser hashes it first.
3. Delete the upload and the ranking changes.

## B7 – Promotion Performance & Honesty Pre-check
1. Open **Promotions**, pick a listing, enter a "was" price far above the current price and press **Check honesty**: **Inflated**, with the 30-day verified high as evidence.
2. Press **Save promotion**: a warning dialog stops it. **Save anyway** records it with "warned".
3. Press **Report** on "Galaxy A15 Eid offer" (ended): views +40.5% and demand per day +61% during the offer, then down after.

## B8 – Sentiment & Perception Insights
1. Open **Sentiment**: positive / negative share, monthly trend, themes, price perception quotes and a per-product table. The net sentiment card says how many labels came from the ML model.
2. Pick a product or switch 3 / 6 / 12 months. Quotes never show names, and emails / phone numbers are removed.

## B9 – What-if Pricing Simulator
1. Open **Pricing simulator**, pick Galaxy A05, move the price slider: predicted demand and revenue change, and the elasticity (about −1.4) is explained in words.
2. Switch to **Your uploaded sales** (uses the B6 orders).
3. A product with little history shows the "fewer than 10 data points" warning.

## B10 – Subscription Plans
1. Open **Plan & billing**: Samsung is on Free, 3 / 3 competitors used.
2. **Upgrade to Pro** with `4000 0000 0000 0002`: "Payment failed… Your plan was not changed", and a Failed attempt is listed.
3. Try again with `4242 4242 4242 4242` (any future expiry, any CVC): the plan becomes Pro and invoice `BT-INV-2026-0001` opens. Competitor and export limits go up at once.
4. **Switch to Free** goes back; new usage follows Free limits again.

# P1–P9 – Platform and intelligence features

Run `npm run seed` again first (new tables and columns). Every account's password is `BrandTruth@123`. The seed already contains a listing import, an outlier, a burst account, two colluding accounts, decided cases, an open appeal, forecasts for every variant, a retired store and an audit trail. The Python service is optional: start `npm run start:python` to see "Python" as the engine; the answers are the same without it.

## P1 – Cross-Catalog Product Matching
1. Log in as `moderator@brandtruth.test`, open **Product matching**. The cards show precision and recall on 288 labelled pairs (100 % / 100 %, 53 sent to review).
2. **Try a title**: "Galaxy A15 8GB/256GB (Official)" auto-matches (similarity 1.0). Try "Galaxy A35 phone": below 0.60, so it would be a new product. Change it to "Galaxy A05 4GB/128GB" vs A15: the model codes differ, so it is not linked.
3. **Import listings** with the sample CSV: the A25 row is matched automatically, "Teer Soybean" goes to review, the Ispahani 400 g tea goes to review too. A row with an unknown store, or "Elephant Road Gadget Point" (deactivated), is rejected with the reason.
4. **Match history** lists the seeded import: 2 GTIN matches, 2 text matches, a new product (Nokia G42 5G) and 3 waiting for a moderator.
5. Open **Moderation**, filter "Unclear product match", press **Link to product** on "Teer Soybean", give a reason: the listing is linked and gets an unverified price.

## P2 – Price Normalization & Online-Offline Reconciliation
1. Open **Unit price calculator**. The two sample offers: ৳480 for 2 x 500 g (VAT included) = ৳480/kg; ৳890 for 2 kg without VAT plus ৳60 delivery = ৳994.50 → ৳497.25/kg. Shop A is cheapest.
2. Set **Compare against: Volume (litre)** and calculate: both rows are rejected ("Mismatched units: g (mass) cannot be compared with l (volume)").
3. Open **Products**, search "Galaxy A05", open the **Online vs in-store** tab: online median ৳12,099 (delivery included) vs in-store medians in Dhaka and Sylhet, about 10–15 % higher. Open "Store prices used" to see shelf price + delivery for each store.

## P3 – Suspicious Price & Manipulation Detection
1. As the moderator, open **Moderation**. At the top (severity High): **Too many submissions in one hour** (Rafi, 11 in 50 minutes, limit 10) and **Accounts confirming each other** (Kamal and Jamal, 4 mutual confirmations). Each card lists their latest submissions.
2. **Statistical outlier**: Tahmid's Galaxy A05 at ৳10,217 has z-score −3.25 against 29 verified prices from the last 30 days, although it is only 22 % below the median (so the old 60 % rule alone would miss it).
3. Log in as `rahim@brandtruth.test` and submit Galaxy A05 at Star Tech for ৳9,000 with a photo: it is flagged at once and appears in the queue.
4. The same checks run every hour as a cron job (`POST /api/anomaly/scan` runs it now).

## P4 – Contributor & Source Trust Scoring
1. Log in as `rahim@brandtruth.test`, open **Reputation**: level Newcomer, trust 1.10 (= his vote weight), progress to Contributor, and the history line "Submission #… rejected −0.3".
2. **Top contributors**: Farhana is Trusted (2.2), Tahmid Contributor (1.8). **Store reliability** shows each store's score and High / Medium / Low.
3. Open **Verify prices**: each card shows the submitter's level next to their trust.
4. "How the score works" lists the formula and the level thresholds.

## P5 – Price Forecast
1. Open **Products**, open any product: under the buy-timing line is "Next 14 days: Likely to drop / Stable / Likely to rise".
2. Open the **Forecast** tab: the last 30 days of daily median verified prices (solid) and the 14-day forecast (dashed), the predicted price and the **backtest error (MAPE)**.
3. Log in as admin, open **ML services**: average MAPE 3.4 % over 262 variants, and how many drop / stay / rise.
4. **Admin dashboard → Refresh forecasts** runs the daily 02:30 job now. A product added by the listing import (Nokia G42 5G) has under 30 observations and says "Not enough data".

## P6 – Moderation & Dispute Console
1. As the moderator, open **Moderation**: one queue with prices, disputes, accounts, matches, a reported review and escalated concerns, sorted by severity then age. Filter by kind.
2. Press any decision: **Save decision** stays disabled until you write a reason of 5+ characters. Confirm the burst: Rafi loses 0.5 trust; the **Action log** tab shows it with the reason.
3. **Appeals** tab: Nabila appealed Mitu's rejection of her price. Mitu sees it but cannot decide it ("another moderator must decide").
4. Log in as `admin@brandtruth.test`, open **Moderation → Appeals**, **Overturn** with a reason: the submission becomes Verified and Nabila gets her 0.3 trust back.
5. Log in as `rahim@brandtruth.test`, open **Decisions & appeals**: Mitu's rejection of his price with the reason and an **Appeal** button (open for 14 days). Appeal it; a second appeal is not possible.

## P7 – Privacy & Anonymization
1. Log in as `sadia@brandtruth.test`, open **Privacy centre**, **Download JSON**: her account, submissions, votes, trust history, alerts, reviews, concerns and decisions in one file. The request is listed below.
2. Log in as `brand@brandtruth.test`: **Market trends** and **Sentiment** show "<5 customers" for small groups, and concern text has phone numbers removed.
3. Back as Sadia, **Delete account**, type the password and DELETE: she is signed out and cannot log in again. As the moderator, her submissions still exist and show "Deleted user #7"; the verified prices are unchanged.

## P8 – Price Provenance & Audit Trail
1. Open any product and press **Why verified?** on a price row: the steps from submission to verified price, votes with voter level and weight, moderator reasons, source reliability and audit entries. After the P6 step 4 overturn, Nabila's price shows the full path including the appeal.
2. Log in as admin, open **Audit log**: every submission, vote, moderation decision, trust change, import, master-data change, role change and privacy request. Filter by user, entity, action and dates; click a row for the details.
3. **Verify hash chain**: "All N entries verified". There is no edit or delete button and no API route; changing a row in the database directly makes this check fail at that row.

## P9 – Admin Dashboard & Master Data
1. Log in as admin, open **Admin dashboard**: coverage, verification rate, open cases (flags by kind, reports, concerns, appeals) and pending brand applications (1, Pran). The numbers are direct counts on the database.
2. Open **Master data → Stores**: "Elephant Road Gadget Point" is inactive with 3 listings kept. Log in as a customer, open **Submit a price**: the store is not in the list (and the API refuses it).
3. Add a region "Barishal", then add a store in it. Try to delete "Dhaka": refused because stores use it; **Deactivate** instead (needs a reason).
4. In **Users and roles**, make Tahmid a moderator with a reason; the change is in the audit log.

