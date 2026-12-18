import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { In } from 'typeorm';
import { actorKey } from '../../analytics/demand-event.service.js';
import { planCatalog } from '../../common/billing-rules.js';
import { inviteExpiresAt } from '../../common/brand-rules.js';
import { DiscountCheckService } from '../../common/discount-check.service.js';
import { checkMapRule } from '../../common/map-rules.js';
import { ApplicationStatus, Brand, BrandApplication, BrandInvite, Category, CompetitorTrack, Concern, ConcernMessage, ConcernStatus, DemandEvent, Listing, MapRule, MapViolation, Notification, ObservationSource, OfficialPrice, OrderRecord, OrderUpload, Plan, PriceFeedUpload, PriceObservation, Product, ProductVariant, Promotion, Region, Review, Store, Subscription, User, UserRole, ViolationStatus, } from '../../entities/index.js';
import { storageHash } from '../../gateway/gateway.service.js';
const DAY_MS = 24 * 60 * 60 * 1000;
const WEEK_MS = 7 * DAY_MS;
let state = 4702;
function random() {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const between = (min, max) => min + random() * (max - min);
const pick = (items) => items[Math.floor(random() * items.length)];
const poisson = (mean) => {
    const l = Math.exp(-mean);
    let k = 0;
    let p = 1;
    do {
        k += 1;
        p *= random();
    } while (p > l);
    return k - 1;
};
const sha = (s) => createHash('sha256').update(s).digest('hex');
const roundPrice = (price) => (price >= 1000 ? Math.round(price / 10) * 10 - 1 : Math.max(1, Math.round(price)));
function gtin13(seed) {
    const body = `890${String(seed).padStart(9, '0')}`.slice(0, 12);
    const sum = [...body].reduce((s, d, i) => s + Number(d) * (i % 2 === 0 ? 1 : 3), 0);
    return body + ((10 - (sum % 10)) % 10);
}
export async function seedBrandFeatures(manager, ctx) {
    const now = Date.now();
    const { users } = ctx;
    const plans = new Map();
    for (const plan of planCatalog)
        plans.set(plan.code, await manager.save(manager.create(Plan, plan)));
    const brands = await manager.find(Brand);
    const brandById = new Map(brands.map((b) => [b.id, b]));
    const variants = await manager.find(ProductVariant, { relations: { product: true, listings: true }, order: { id: 'ASC' } });
    for (const variant of variants) {
        const brand = brandById.get(variant.product.brandId);
        const prices = variant.listings.map((l) => l.currentPrice).filter((p) => p !== null);
        const index = variants.filter((v) => v.productId === variant.productId && v.id <= variant.id).length;
        variant.sku = `${brand.name.replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase()}-${String(variant.productId).padStart(4, '0')}-${index}`;
        variant.gtin = gtin13(variant.id * 7919);
        variant.msrp = prices.length ? roundPrice(Math.max(...prices) * 1.04) : null;
    }
    await manager.save(variants, { chunk: 200 });
    for (const seed of ctx.storeSeeds.filter((s) => s.brand)) {
        const brand = brands.find((b) => b.name === seed.brand);
        if (brand)
            await manager.update(Store, { name: seed.name }, { brandId: brand.id });
    }
    const samsung = brands.find((b) => b.name === 'Samsung');
    await manager.update(Brand, samsung.id, { verified: true, officialDomain: 'samsung.com', verifiedAt: new Date(now - 60 * DAY_MS) });
    const evidenceDir = resolve(process.env.EVIDENCE_DIR ?? join('uploads', 'evidence'));
    await mkdir(evidenceDir, { recursive: true });
    await writeFile(join(evidenceDir, 'seed-trade-licence.pdf'), Buffer.from('%PDF-1.4\n% BrandTruth demo trade licence (placeholder)\n%%EOF\n'));
    const licence = { licenceFile: 'seed-trade-licence.pdf', licenceMimeType: 'application/pdf' };
    const approvedAt = new Date(now - 60 * DAY_MS);
    const samsungApp = await manager.save(manager.create(BrandApplication, {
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
    }));
    await manager.update(BrandApplication, samsungApp.id, { createdAt: new Date(approvedAt.getTime() - 2 * DAY_MS) });
    const analyst = await manager.save(manager.create(User, { name: 'Ayesha Analyst', email: 'analyst@brandtruth.test', role: UserRole.BrandAnalyst, brandId: samsung.id, trustScore: 1.0, passwordHash: ctx.passwordHash }));
    users.analyst = analyst;
    const pranRep = await manager.save(manager.create(User, { name: 'Pran Marketing', email: 'pran@brandtruth.test', role: UserRole.Customer, trustScore: 1.0, passwordHash: ctx.passwordHash }));
    users.pran = pranRep;
    await manager.save(manager.create(BrandApplication, {
        applicantId: pranRep.id,
        brandName: 'Pran',
        officialDomain: 'pranfoods.net',
        contactEmail: 'marketing@pranfoods.net',
        tradeLicenceNumber: 'TRAD/DNCC/118204/2021',
        note: 'We want to publish our official MRP for snacks and beverages.',
        ...licence,
    }));
    await manager.save(manager.create(BrandApplication, {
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
    }));
    await manager.save([
        manager.create(BrandInvite, { brandId: samsung.id, email: 'farhana@brandtruth.test', token: sha('invite-farhana').slice(0, 48), invitedById: users.brand.id, expiresAt: inviteExpiresAt(new Date(now - 2 * 3600_000)) }),
        manager.create(BrandInvite, { brandId: samsung.id, email: 'old.analyst@samsung.com', token: sha('invite-expired').slice(0, 48), invitedById: users.brand.id, expiresAt: inviteExpiresAt(new Date(now - 5 * DAY_MS)) }),
    ]);
    await manager.save(manager.create(Subscription, { brandId: samsung.id, planId: plans.get('free').id, startedAt: approvedAt, currentPeriodEnd: null }));
    const samsungStore = await manager.findOneByOrFail(Store, { name: 'Samsung Bangladesh Online' });
    const samsungVariants = variants.filter((v) => v.product.brandId === samsung.id);
    const feed = await manager.save(manager.create(PriceFeedUpload, { brandId: samsung.id, uploadedById: users.brand.id, fileName: 'samsung-official-prices-dec.csv', totalRows: 0, importedRows: 0, updatedRows: 0, rejectedRows: 0, report: [] }));
    const report = [];
    let line = 2;
    for (const variant of samsungVariants) {
        const listing = await manager.findOneBy(Listing, { variantId: variant.id, storeId: samsungStore.id });
        if (!listing || listing.currentPrice === null)
            continue;
        const price = roundPrice(listing.currentPrice);
        await manager.save(manager.create(OfficialPrice, { brandId: samsung.id, listingId: listing.id, price, uploadId: feed.id }));
        const observedAt = new Date(now - 3 * 3600_000);
        await manager.save(manager.create(PriceObservation, { listingId: listing.id, price, observedAt, verified: true, source: ObservationSource.Brand }));
        await manager.update(Listing, listing.id, { currentPrice: price, lastObservedAt: observedAt, lastVerified: true, lastSource: ObservationSource.Brand });
        report.push({ line: line++, sku: variant.sku, status: 'imported' });
    }
    report.push({ line: line++, sku: 'SAM-9999-1', status: 'rejected', reason: 'Unknown SKU "SAM-9999-1" (not in your catalog)' });
    report.push({ line: line++, sku: samsungVariants[0].sku, status: 'rejected', reason: 'Negative price' });
    await manager.update(PriceFeedUpload, feed.id, { report, totalRows: report.length, importedRows: report.length - 2, rejectedRows: 2 });
    const phones = await manager.findOneByOrFail(Category, { name: 'Mobile Phones' });
    const phoneProducts = await manager.find(Product, { where: { categoryId: phones.id }, relations: { variants: { listings: true } } });
    const avgPrice = (p) => {
        const prices = p.variants.flatMap((v) => v.listings.map((l) => l.currentPrice)).filter((x) => x !== null);
        return prices.reduce((s, x) => s + x, 0) / Math.max(1, prices.length);
    };
    const samsungPhones = phoneProducts.filter((p) => p.brandId === samsung.id).sort((a, b) => a.id - b.id);
    const rivals = phoneProducts.filter((p) => p.brandId !== samsung.id);
    const trackFor = (own, n) => [...rivals].sort((a, b) => Math.abs(avgPrice(a) - avgPrice(own)) - Math.abs(avgPrice(b) - avgPrice(own))).slice(0, n);
    const a15 = samsungPhones.find((p) => p.name.endsWith('A15'));
    const a05 = samsungPhones.find((p) => p.name.endsWith('A05'));
    const [r1, r2] = trackFor(a15, 2);
    const [r3] = trackFor(a05, 1);
    await manager.save([
        manager.create(CompetitorTrack, { brandId: samsung.id, ownProductId: a15.id, competitorProductId: r1.id, source: 'auto' }),
        manager.create(CompetitorTrack, { brandId: samsung.id, ownProductId: a15.id, competitorProductId: r2.id, source: 'manual' }),
        manager.create(CompetitorTrack, { brandId: samsung.id, ownProductId: a05.id, competitorProductId: r3.id, source: 'auto' }),
    ]);
    const daraz = await manager.findOneByOrFail(Store, { name: 'Daraz' });
    const pickaboo = await manager.findOneByOrFail(Store, { name: 'Pickaboo' });
    const ruled = samsungPhones.slice(0, 5).map((p) => samsungVariants.find((v) => v.productId === p.id));
    const rules = [];
    for (const variant of ruled) {
        const listings = await manager.find(Listing, { where: { variantId: variant.id } });
        const prices = listings.map((l) => l.currentPrice).filter((x) => x !== null).sort((a, b) => a - b);
        const median = prices[Math.floor(prices.length / 2)];
        rules.push(await manager.save(manager.create(MapRule, { brandId: samsung.id, variantId: variant.id, minAdvertisedPrice: roundPrice(median * 0.96), msrp: variant.msrp })));
    }
    const undercut = async (variantId, storeId, factor) => {
        let listing = await manager.findOneBy(Listing, { variantId, storeId });
        if (!listing)
            listing = await manager.save(manager.create(Listing, { variantId, storeId }));
        const rule = rules.find((r) => r.variantId === variantId);
        const price = roundPrice(rule.minAdvertisedPrice * factor);
        const observedAt = new Date(now - 20 * 3600_000);
        await manager.save(manager.create(PriceObservation, { listingId: listing.id, price, observedAt, verified: true, source: ObservationSource.Community }));
        await manager.update(Listing, listing.id, { currentPrice: price, lastObservedAt: observedAt, lastVerified: true, lastSource: ObservationSource.Community });
    };
    const a15Variant = samsungVariants.find((v) => v.productId === a15.id);
    const a05Variant = samsungVariants.find((v) => v.productId === a05.id);
    await undercut(a15Variant.id, daraz.id, 0.9);
    await undercut(a05Variant.id, pickaboo.id, 0.93);
    let violations = 0;
    for (const rule of rules) {
        const listings = await manager.find(Listing, { where: { variantId: rule.variantId, lastVerified: true } });
        for (const listing of listings) {
            if (listing.currentPrice === null || listing.lastSource === 'brand')
                continue;
            const kind = checkMapRule(listing.currentPrice, rule);
            if (!kind)
                continue;
            const seenAt = new Date(now - 20 * 3600_000);
            await manager.save(manager.create(MapViolation, { brandId: samsung.id, ruleId: rule.id, listingId: listing.id, kind, observedPrice: listing.currentPrice, threshold: kind === 'below_map' ? rule.minAdvertisedPrice : rule.msrp, firstSeenAt: seenAt, lastSeenAt: seenAt }));
            violations += 1;
        }
    }
    const oldListing = await manager.findOneBy(Listing, { variantId: ruled[2].id, storeId: daraz.id });
    if (oldListing) {
        const rule = rules[2];
        await manager.save([
            manager.create(MapViolation, { brandId: samsung.id, ruleId: rule.id, listingId: oldListing.id, kind: 'below_map', observedPrice: roundPrice(rule.minAdvertisedPrice * 0.94), threshold: rule.minAdvertisedPrice, status: ViolationStatus.Resolved, firstSeenAt: new Date(now - 30 * DAY_MS), lastSeenAt: new Date(now - 26 * DAY_MS), stillBreaking: false, note: 'Seller corrected the listing after our call.', acknowledgedAt: new Date(now - 29 * DAY_MS), resolvedAt: new Date(now - 25 * DAY_MS) }),
            manager.create(MapViolation, { brandId: samsung.id, ruleId: rule.id, listingId: oldListing.id, kind: 'below_map', observedPrice: roundPrice(rule.minAdvertisedPrice * 0.97), threshold: rule.minAdvertisedPrice, status: ViolationStatus.Acknowledged, firstSeenAt: new Date(now - 6 * DAY_MS), lastSeenAt: new Date(now - 4 * DAY_MS), stillBreaking: false, note: 'Asked Daraz seller to update the price.', acknowledgedAt: new Date(now - 5 * DAY_MS) }),
        ]);
    }
    for (const member of [users.brand, analyst]) {
        await manager.save(manager.create(Notification, { userId: member.id, kind: 'brand', title: `${violations} new MAP violations`, body: 'A verified seller price broke your minimum advertised price. Open Price compliance to review.' }));
    }
    const shopperRows = Array.from({ length: 40 }, (_, i) => manager.create(User, { name: `Shopper ${String(i + 1).padStart(2, '0')}`, email: `shopper${String(i + 1).padStart(2, '0')}@brandtruth.test`, role: UserRole.Customer, trustScore: 1.0, passwordHash: ctx.passwordHash }));
    const shoppers = await manager.save(shopperRows, { chunk: 50 });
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
    const regions = await manager.find(Region);
    const regionWeights = regions.map((r) => (r.name === 'Dhaka' ? 5 : r.name === 'Chattogram' ? 2 : 1));
    const pickRegion = () => {
        let x = random() * regionWeights.reduce((s, w) => s + w, 0);
        for (let i = 0; i < regions.length; i += 1)
            if ((x -= regionWeights[i]) < 0)
                return regions[i].id;
        return regions[0].id;
    };
    const products = await manager.find(Product, { relations: { category: true } });
    const categories = await manager.find(Category);
    const firstVariantOf = new Map();
    for (const v of variants)
        if (!firstVariantOf.has(v.productId))
            firstVariantOf.set(v.productId, v.id);
    const weeks = 26;
    const from = now - weeks * WEEK_MS;
    const samsungFirst = samsungPhones.concat(products.filter((p) => p.brandId === samsung.id && p.categoryId !== phones.id)).map((p) => firstVariantOf.get(p.id));
    const obs = await manager.find(PriceObservation, { where: { verified: true, listing: { variantId: In(samsungFirst) } }, relations: { listing: true } });
    const weeklyPrice = new Map();
    for (const vId of samsungFirst) {
        const list = obs.filter((o) => o.listing.variantId === vId);
        weeklyPrice.set(vId, Array.from({ length: weeks }, (_, w) => {
            const inWeek = list.filter((o) => o.observedAt.getTime() >= from + w * WEEK_MS && o.observedAt.getTime() < from + (w + 1) * WEEK_MS).map((o) => o.price);
            return inWeek.length ? inWeek.reduce((s, x) => s + x, 0) / inWeek.length : NaN;
        }));
    }
    const events = [];
    const push = (type, w, data) => {
        const shopper = pick(shoppers);
        events.push({ type, productId: data.productId ?? null, categoryId: data.categoryId, regionId: pickRegion(), query: data.query ?? null, actorKey: actorKey({ userId: shopper.id }), createdAt: new Date(from + w * WEEK_MS + random() * WEEK_MS) });
    };
    for (let w = 0; w < weeks; w += 1) {
        for (const category of categories) {
            const searches = poisson(category.name === 'Mobile Phones' ? 14 : 5);
            for (let i = 0; i < searches; i += 1)
                push('search', w, { categoryId: category.id, query: category.name });
        }
        for (const product of products) {
            const isSamsung = product.brandId === samsung.id;
            const vId = firstVariantOf.get(product.id);
            let views;
            if (isSamsung) {
                const prices = weeklyPrice.get(vId);
                const valid = prices.filter((p) => !Number.isNaN(p));
                const ref = valid.reduce((s, x) => s + x, 0) / Math.max(1, valid.length);
                const price = Number.isNaN(prices[w]) ? ref : prices[w];
                views = Math.round(30 * (price / ref) ** -1.8 * between(0.95, 1.05));
            }
            else {
                views = poisson(2.2);
            }
            for (let i = 0; i < views; i += 1)
                push('product_view', w, { productId: product.id, categoryId: product.categoryId });
            const adds = poisson(isSamsung ? 1.2 : 0.35);
            for (let i = 0; i < adds; i += 1)
                push('watchlist_add', w, { productId: product.id, categoryId: product.categoryId });
            if (random() < (isSamsung ? 0.35 : 0.08))
                push('alert_trigger', w, { productId: product.id, categoryId: product.categoryId });
        }
    }
    for (let i = 0; i < 26; i += 1) {
        const type = i % 4 === 0 ? 'watchlist_add' : 'product_view';
        events.push({ type, productId: a15.id, categoryId: a15.categoryId, regionId: pickRegion(), query: null, actorKey: actorKey({ userId: pick(shoppers).id }), createdAt: new Date(promoStart.getTime() + random() * (promoEnd.getTime() - promoStart.getTime())) });
    }
    for (let i = 0; i < events.length; i += 500)
        await manager.insert(DemandEvent, events.slice(i, i + 500));
    const samsungProducts = products.filter((p) => p.brandId === samsung.id);
    const texts = [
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
    const reviewRows = [];
    const used = new Set();
    for (let i = 0; i < 140; i += 1) {
        const shopper = pick(shoppers);
        const product = pick(samsungProducts);
        const key = `${shopper.id}:${product.id}`;
        if (used.has(key))
            continue;
        used.add(key);
        const [rating, comment] = pick(texts);
        const at = new Date(now - between(1, 178) * DAY_MS);
        reviewRows.push({ userId: shopper.id, productId: product.id, rating, valueRating: rating, comment, createdAt: at, updatedAt: at });
    }
    for (const shopper of shoppers.slice(0, 6)) {
        const key = `${shopper.id}:${a15.id}`;
        if (used.has(key))
            continue;
        used.add(key);
        const at = new Date(promoStart.getTime() + between(0.2, 6.5) * DAY_MS);
        reviewRows.push({ userId: shopper.id, productId: a15.id, rating: 5, valueRating: 5, comment: 'Bought it in the Eid offer, great price and fast delivery.', createdAt: at, updatedAt: at });
    }
    for (let i = 0; i < reviewRows.length; i += 200)
        await manager.insert(Review, reviewRows.slice(i, i + 200));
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
        const concernId = result.identifiers[0].id;
        await manager.insert(ConcernMessage, [
            { concernId, authorId: shopper.id, authorLabel: 'Customer', body: message, createdAt },
            { concernId, authorId: users.brand.id, authorLabel: 'Brand Representative', body: 'Thank you for telling us. Our team is looking into it.', createdAt: new Date(createdAt.getTime() + 2 * DAY_MS) },
        ]);
    }
    const upload = await manager.save(manager.create(OrderUpload, { brandId: samsung.id, uploadedById: users.brand.id, fileName: 'samsung-online-orders-h2.csv', acceptedRows: 0, rejectedRows: 2, report: [{ line: 14, reason: 'customer_id must be a SHA-256 hash (64 hex characters), never a raw id, email or phone' }, { line: 88, reason: 'Unknown SKU "SAM-0000-9" (not in your catalog)' }] }));
    const byName = (suffix) => samsungProducts.find((p) => p.name.endsWith(suffix));
    const entry = [
        [a05, 0.3, 0.62],
        [a15, 0.22, 0.4],
        [byName('Galaxy Fit3'), 0.14, 0.55],
        [byName('Galaxy Buds FE'), 0.1, 0.35],
        [byName('A35 5G'), 0.08, 0.25],
        [byName('S24 FE'), 0.06, 0.12],
        [byName('Galaxy Watch6 40mm'), 0.05, 0.3],
        [byName('980 1TB NVMe SSD'), 0.05, 0.2],
    ];
    const upgradeFrom = new Map([
        [a05?.id, [byName('Galaxy Buds FE'), byName('Galaxy Fit3'), a15, byName('A35 5G')]],
        [a15?.id, [byName('Galaxy Buds FE'), byName('A35 5G')]],
        [byName('Galaxy Fit3')?.id, [byName('Galaxy Watch6 40mm'), a05]],
        [byName('Galaxy Buds FE')?.id, [byName('Galaxy Fit3')]],
    ]);
    const priceOf = (p, at) => {
        const series = weeklyPrice.get(firstVariantOf.get(p.id));
        const w = Math.min(weeks - 1, Math.max(0, Math.floor((at - from) / WEEK_MS)));
        const value = series?.[w];
        const fallback = variants.find((v) => v.id === firstVariantOf.get(p.id))?.msrp ?? 10000;
        return Math.round((value && !Number.isNaN(value) ? value : fallback) * between(0.98, 1.02));
    };
    const elastic = (p, w) => {
        const series = weeklyPrice.get(firstVariantOf.get(p.id)) ?? [];
        const valid = series.filter((x) => !Number.isNaN(x));
        const ref = valid.reduce((sum, x) => sum + x, 0) / Math.max(1, valid.length);
        const price = series[w];
        return price && !Number.isNaN(price) && ref ? (price / ref) ** -1.8 : 1;
    };
    const orders = [];
    let customerNo = 0;
    for (let w = 1; w < weeks; w += 1) {
        for (const [firstProduct, share, comeBack] of entry) {
            if (!firstProduct)
                continue;
            const arrivals = Math.round(((1000 * share) / (weeks - 1)) * elastic(firstProduct, w) * between(0.96, 1.04));
            for (let i = 0; i < arrivals; i += 1) {
                const customer = storageHash(sha(`samsung-customer-${customerNo++}`));
                const firstAt = Math.min(now - DAY_MS, from + w * WEEK_MS + random() * WEEK_MS);
                orders.push({ uploadId: upload.id, brandId: samsung.id, customerHash: customer, productId: firstProduct.id, orderDate: new Date(firstAt), amount: priceOf(firstProduct, firstAt), quantity: 1 });
                if (random() < comeBack) {
                    const next = pick((upgradeFrom.get(firstProduct.id) ?? [byName('Galaxy Buds FE')]).filter((p) => Boolean(p)));
                    const at = Math.min(now - DAY_MS, firstAt + between(5, 80) * DAY_MS);
                    orders.push({ uploadId: upload.id, brandId: samsung.id, customerHash: customer, productId: next.id, orderDate: new Date(at), amount: priceOf(next, at), quantity: 1 });
                }
            }
        }
    }
    for (let i = 0; i < orders.length; i += 300)
        await manager.insert(OrderRecord, orders.slice(i, i + 300));
    await manager.update(OrderUpload, upload.id, { acceptedRows: orders.length });
    console.log(`Brand features: Samsung verified (Free plan), 1 analyst, 1 pending + 1 rejected application, ${violations} MAP violations, ${events.length} demand events, ${reviewRows.length} brand reviews, 18 concerns, ${orders.length} anonymized orders.`);
}
//# sourceMappingURL=brand-seed.js.map