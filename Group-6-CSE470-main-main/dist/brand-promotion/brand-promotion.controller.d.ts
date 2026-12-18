import { type BrandContext } from '../brand-access/brand-context.js';
import { BrandPromotionService } from './brand-promotion.service.js';
import { BrandPromotionDto, SaveBrandPromotionDto } from './dto/brand-promotion.dto.js';
export declare class BrandPromotionController {
    private readonly promotions;
    constructor(promotions: BrandPromotionService);
    list(ctx: BrandContext): Promise<{
        id: number;
        title: string;
        productName: string;
        variant: string;
        store: string;
        claimedOriginalPrice: number;
        promoPrice: number;
        startsAt: Date;
        endsAt: Date;
        status: string;
        precheckVerdict: string | null;
        warningAcknowledged: boolean;
        loggedByBrand: boolean;
    }[]>;
    listings(ctx: BrandContext): Promise<{
        listingId: number;
        label: string;
        currentPrice: number | null;
    }[]>;
    precheck(ctx: BrandContext, dto: BrandPromotionDto): Promise<{
        startsAt: Date;
        endsAt: Date;
        warning: boolean;
        product: string;
        variant: string;
        store: string;
        verdict: "Genuine" | "Inflated" | "Insufficient data";
        highestVerifiedPrice: number | null;
        highestVerifiedDate: string | null;
        highestVerifiedChannel: string | null;
        highestVerifiedStore: string | null;
        verifiedObservations: number;
        windowDays: number;
        claimedDiscountPercent: number;
        message: string;
    }>;
    save(ctx: BrandContext, dto: SaveBrandPromotionDto): Promise<{
        success: boolean;
        id: number;
        verdict: "Genuine" | "Inflated" | "Insufficient data";
    }>;
    report(ctx: BrandContext, id: number): Promise<{
        promotion: {
            id: number;
            title: string;
            productName: string;
            variant: string;
            store: string;
            claimedOriginalPrice: number;
            promoPrice: number;
            precheckVerdict: string | null;
        };
        windows: {
            lengthDays: number;
            before: {
                from: Date;
                to: Date;
            };
            during: {
                from: Date;
                to: Date;
            };
            after: {
                from: Date;
                to: Date;
            };
        };
        afterComplete: boolean;
        metrics: {
            before: {
                averagePrice: number | null;
                priceObservations: number;
                productViews: number;
                watchlistAdds: number;
                demandPerDay: number;
                reviews: number;
                positiveShare: number | null;
                averageRating: number | null;
                concerns: number;
            };
            during: {
                averagePrice: number | null;
                priceObservations: number;
                productViews: number;
                watchlistAdds: number;
                demandPerDay: number;
                reviews: number;
                positiveShare: number | null;
                averageRating: number | null;
                concerns: number;
            };
            after: {
                averagePrice: number | null;
                priceObservations: number;
                productViews: number;
                watchlistAdds: number;
                demandPerDay: number;
                reviews: number;
                positiveShare: number | null;
                averageRating: number | null;
                concerns: number;
            };
        };
        change: {
            during: {
                [k: string]: number | null;
            };
            after: {
                [k: string]: number | null;
            };
        };
    }>;
}
