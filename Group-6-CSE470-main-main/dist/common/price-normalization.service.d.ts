export interface NormalizedPriceInput {
    price: number;
    quantity?: number;
    unit?: string;
    vat?: boolean;
    deliveryFee?: number;
    targetUnit?: string;
}
export declare class PriceNormalizationService {
    normalizePrice(input: NormalizedPriceInput): {
        total: number;
        perUnit: number;
        unit: string;
        valid: boolean;
        message?: string;
    };
    perUnitPrice(price: number, packQuantity: number, unitCode: string): {
        perUnit: number;
        perUnitLabel: string;
    } | null;
    parsePack(text: string): {
        count: number;
        amount: number;
        unit: string;
    } | null;
    normalizeOffer(input: {
        price: number;
        pack: string;
        vatIncluded?: boolean;
        deliveryFee?: number;
        compareUnit?: string;
    }): {
        pack: {
            count: number;
            amount: number;
            unit: string;
        };
        totalQuantity: number;
        unit: string;
        vatAdded: number;
        deliveryFee: number;
        total: number;
        perUnit: number;
        perUnitLabel: string;
        explanation: string;
    };
    dimensionOf(unit: string): 'mass' | 'volume' | 'count' | null;
    private unitCode;
    private parseUnitToBase;
    private isMismatchedUnit;
}
