import { CatalogService } from '../catalog/catalog.service.js';
import { DiscountCheckService } from '../common/discount-check.service.js';
import type { CheckDiscountDto } from './dto/check-discount.dto.js';
export declare class DiscountService {
    private readonly catalog;
    private readonly rule;
    constructor(catalog: CatalogService, rule: DiscountCheckService);
    check(dto: CheckDiscountDto): Promise<{
        verdict: "Genuine" | "Inflated" | "Insufficient data";
        highestVerifiedPrice: number | null;
        highestVerifiedDate: string | null;
        highestVerifiedChannel: string | null;
        highestVerifiedStore: string | null;
        verifiedObservations: number;
        windowDays: number;
        claimedDiscountPercent: number;
        message: string;
        variant: {
            id: number;
            label: string;
        };
    }>;
    verifiedHistory(productId: number, variantId?: number): Promise<{
        price: number;
        date: string;
        store: string;
        channel: string;
        variant: string;
        verified: boolean;
    }[]>;
}
