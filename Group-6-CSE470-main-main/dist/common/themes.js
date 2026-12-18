export const THEMES = {
    price: ['price', 'cheap', 'cheaper', 'expensive', 'overpriced', 'cost', 'value', 'worth', 'taka', 'tk', 'afford', 'money'],
    discount: ['discount', 'sale', 'offer', 'deal', 'promo', 'promotion', 'coupon', 'mrp'],
    quality: ['quality', 'build', 'broke', 'broken', 'flimsy', 'durable', 'sturdy', 'solid', 'defect', 'damaged'],
    delivery: ['delivery', 'shipping', 'courier', 'late', 'arrived', 'deliver', 'package', 'packaging'],
    battery: ['battery', 'charge', 'charging', 'backup'],
    service: ['service', 'support', 'warranty', 'refund', 'return', 'staff', 'reply', 'invoice', 'retailer'],
    authenticity: ['fake', 'original', 'genuine', 'authentic', 'counterfeit', 'copy'],
    performance: ['fast', 'slow', 'lag', 'performance', 'speed', 'smooth', 'works', 'reliable'],
};
const words = (text) => text.toLowerCase().match(/[a-z]+/g) ?? [];
export function extractThemes(text) {
    const tokens = new Set(words(text));
    return Object.entries(THEMES)
        .filter(([, keywords]) => keywords.some((k) => tokens.has(k)))
        .map(([theme]) => theme);
}
export function isPriceMention(text) {
    const themes = extractThemes(text);
    return themes.includes('price') || themes.includes('discount');
}
//# sourceMappingURL=themes.js.map