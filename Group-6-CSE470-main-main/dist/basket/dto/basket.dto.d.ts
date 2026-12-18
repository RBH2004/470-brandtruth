export declare class BasketItemDto {
    variantId: number;
    quantity: number;
}
export declare class OptimizeBasketDto {
    items: BasketItemDto[];
}
export declare class SaveBasketDto extends OptimizeBasketDto {
    name: string;
}
