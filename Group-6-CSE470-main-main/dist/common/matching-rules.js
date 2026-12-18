import { businessRules } from './rules.config.js';
const UNIT_SYNONYMS = {
    gb: 'gb', tb: 'tb', kg: 'kg', g: 'g', gm: 'g', gram: 'g', grams: 'g', ml: 'ml', l: 'l', ltr: 'l', litre: 'l', liter: 'l',
    inch: 'inch', in: 'inch', mah: 'mah', w: 'w', pcs: 'pcs', pc: 'pcs', pieces: 'pcs', ton: 'ton', mm: 'mm',
};
const UNIT_TOKEN = /^\d+(\.\d+)?(gb|tb|kg|g|ml|l|inch|mah|w|pcs|ton|mm)$/;
const STOPWORDS = new Set(['the', 'with', 'and', 'for', 'new', 'original', 'official', 'edition', 'bd', 'bangladesh', 'genuine', 'standard']);
export function tokenize(text) {
    const prepared = text
        .toLowerCase()
        .replace(/"/g, ' inch ')
        .replace(/&/g, ' and ')
        .replace(/(\d+(?:\.\d+)?)\s*(gb|tb|kg|gm|grams|gram|g|ml|ltr|litre|liter|l|inch|in|mah|w|pcs|pc|pieces|ton|mm)\b/g, (_m, n, u) => ` ${n}${UNIT_SYNONYMS[u]} `);
    return (prepared.match(/[a-z0-9]+(?:\.[0-9]+)?/g) ?? []).filter((t) => !STOPWORDS.has(t));
}
function brandTokens(brand) {
    return new Set(brand ? tokenize(brand) : []);
}
function trigrams(tokens) {
    const text = ` ${tokens.join(' ')} `;
    const grams = new Map();
    for (let i = 0; i + 3 <= text.length; i += 1) {
        const gram = text.slice(i, i + 3);
        grams.set(gram, (grams.get(gram) ?? 0) + 1);
    }
    return grams;
}
export function cosine(a, b) {
    let dot = 0;
    for (const [key, value] of a)
        dot += value * (b.get(key) ?? 0);
    const norm = (m) => Math.sqrt([...m.values()].reduce((s, v) => s + v * v, 0));
    const denominator = norm(a) * norm(b);
    return denominator === 0 ? 0 : dot / denominator;
}
function jaccard(a, b) {
    const union = new Set([...a, ...b]);
    if (union.size === 0)
        return 1;
    let inter = 0;
    for (const x of a)
        if (b.has(x))
            inter += 1;
    return inter / union.size;
}
const isCode = (t) => /\d/.test(t);
const isModelCode = (t) => /[a-z]/.test(t) && /\d/.test(t) && !UNIT_TOKEN.test(t);
function brandScore(left, right, leftTokens, rightTokens) {
    const lb = brandTokens(left.brand);
    const rb = brandTokens(right.brand);
    const overlaps = (brand, tokens) => brand.size > 0 && [...brand].every((t) => tokens.includes(t));
    if (lb.size && rb.size)
        return jaccard(lb, rb) > 0 ? 1 : 0;
    if (rb.size)
        return overlaps(rb, leftTokens) ? 1 : 0;
    if (lb.size)
        return overlaps(lb, rightTokens) ? 1 : 0;
    return 0;
}
export function similarity(left, right) {
    const leftAll = tokenize(left.title);
    const rightAll = tokenize(right.title);
    const brandWords = new Set([...brandTokens(left.brand), ...brandTokens(right.brand)]);
    const leftWords = leftAll.filter((t) => !brandWords.has(t));
    const rightWords = rightAll.filter((t) => !brandWords.has(t));
    const title = cosine(trigrams(leftWords), trigrams(rightWords));
    const brand = brandScore(left, right, leftAll, rightAll);
    const leftCodes = new Set(leftWords.filter(isCode));
    const rightCodes = new Set(rightWords.filter(isCode));
    const specs = leftCodes.size === 0 && rightCodes.size === 0 ? 1 : leftCodes.size === 0 || rightCodes.size === 0 ? 0.5 : jaccard(leftCodes, rightCodes);
    const leftModels = new Set(leftWords.filter(isModelCode));
    const rightModels = new Set(rightWords.filter(isModelCode));
    const modelConflict = leftModels.size > 0 && rightModels.size > 0 && [...leftModels].every((m) => !rightModels.has(m));
    let score = 0.5 * title + 0.2 * brand + 0.3 * specs;
    if (modelConflict)
        score *= 0.7;
    const r = (x) => Math.round(x * 1000) / 1000;
    return { score: r(score), title: r(title), brand, specs: r(specs), modelConflict };
}
export function decideMatch(score, gtinMatched = false) {
    if (gtinMatched || score >= businessRules.matchAutoThreshold)
        return 'auto';
    if (score >= businessRules.matchReviewThreshold)
        return 'review';
    return 'new';
}
export function isValidGtin(gtin) {
    if (!gtin || !/^\d{8}$|^\d{12,14}$/.test(gtin))
        return false;
    const digits = gtin.split('').map(Number);
    const check = digits.pop();
    const sum = digits.reverse().reduce((s, d, i) => s + d * (i % 2 === 0 ? 3 : 1), 0);
    return (10 - (sum % 10)) % 10 === check;
}
export function findBestMatch(incoming, catalog) {
    if (incoming.gtin && isValidGtin(incoming.gtin)) {
        const exact = catalog.find((c) => c.gtin === incoming.gtin);
        if (exact)
            return { entry: exact, method: 'gtin', breakdown: { score: 1, title: 1, brand: 1, specs: 1, modelConflict: false }, decision: 'auto' };
    }
    let best = null;
    for (const entry of catalog) {
        const breakdown = similarity(incoming, { title: entry.title, brand: entry.brand });
        if (!best || breakdown.score > best.breakdown.score)
            best = { entry, breakdown };
    }
    if (!best)
        return { entry: null, method: 'none', breakdown: null, decision: 'new' };
    const decision = decideMatch(best.breakdown.score);
    return { entry: decision === 'new' ? null : best.entry, method: decision === 'new' ? 'none' : 'text', breakdown: best.breakdown, decision };
}
export function evaluatePairs(pairs) {
    let tp = 0;
    let fp = 0;
    let fn = 0;
    let review = 0;
    for (const pair of pairs) {
        const decision = decideMatch(similarity(pair.left, pair.right).score);
        if (decision === 'review')
            review += 1;
        if (decision === 'auto' && pair.isMatch)
            tp += 1;
        else if (decision === 'auto' && !pair.isMatch)
            fp += 1;
        else if (decision !== 'auto' && pair.isMatch)
            fn += 1;
    }
    const precision = tp + fp === 0 ? null : Math.round((tp / (tp + fp)) * 1000) / 1000;
    const recall = tp + fn === 0 ? null : Math.round((tp / (tp + fn)) * 1000) / 1000;
    return { pairs: pairs.length, truePositives: tp, falsePositives: fp, falseNegatives: fn, sentToReview: review, precision, recall };
}
//# sourceMappingURL=matching-rules.js.map