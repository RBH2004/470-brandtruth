export interface BasketOffer {
    store: string;
    price: number;
    deliveryFee: number;
    verified: boolean;
}
export interface BasketItem {
    id: string;
    name: string;
    quantity: number;
    offers: BasketOffer[];
}
export interface PlanLine {
    itemId: string;
    itemName: string;
    store: string;
    unitPrice: number;
    quantity: number;
    lineTotal: number;
}
export interface BasketPlan {
    stores: string[];
    lines: PlanLine[];
    itemsTotal: number;
    deliveryTotal: number;
    total: number;
}
export declare class BasketOptimizerService {
    optimize(items: BasketItem[]): {
        missing: string[];
        cheapestPerItem: {
            itemId: string;
            itemName: string;
            store: string;
            unitPrice: number;
            quantity: number;
            lineTotal: number;
        }[];
        singleStorePlan: BasketPlan | null;
        splitAcrossStoresPlan: BasketPlan | null;
        recommended: string | null;
        savings: number;
    };
    private storeFees;
    private planFor;
    private findSingleStorePlan;
    private findSplitPlan;
}
