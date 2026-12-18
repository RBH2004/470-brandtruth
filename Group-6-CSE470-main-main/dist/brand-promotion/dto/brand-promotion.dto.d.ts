export declare class BrandPromotionDto {
    listingId: number;
    claimedOriginalPrice: number;
    promoPrice: number;
    startsAt?: string;
    endsAt: string;
}
export declare class SaveBrandPromotionDto extends BrandPromotionDto {
    title: string;
    acknowledgeWarning?: boolean;
}
