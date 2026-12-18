import { Repository } from 'typeorm';
import type { BrandContext } from '../brand-access/brand-context.js';
import { CatalogService } from '../catalog/catalog.service.js';
import { DiscountCheckService } from '../common/discount-check.service.js';
import { Listing } from '../entities/catalog.entities.js';
import { Concern, Review } from '../entities/engagement.entities.js';
import { DemandEvent } from '../entities/intelligence.entities.js';
import { PriceObservation } from '../entities/price-observation.entity.js';
import { Promotion } from '../entities/promotion.entity.js';
import type { BrandPromotionDto, SaveBrandPromotionDto } from './dto/brand-promotion.dto.js';
export declare class BrandPromotionService {
    private readonly promotions;
    private readonly listings;
    private readonly observations;
    private readonly events;
    private readonly reviews;
    private readonly concerns;
    private readonly catalog;
    private readonly rule;
    constructor(promotions: Repository<Promotion>, listings: Repository<Listing>, observations: Repository<PriceObservation>, events: Repository<DemandEvent>, reviews: Repository<Review>, concerns: Repository<Concern>, catalog: CatalogService, rule: DiscountCheckService);
    listingOptions(ctx: BrandContext): Promise<{
        listingId: number;
        label: string;
        currentPrice: number | null;
    }[]>;
    list(ctx: BrandContext, now?: Date): Promise<{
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
    report(ctx: BrandContext, id: number, now?: Date): Promise<{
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
    private validate;
}
