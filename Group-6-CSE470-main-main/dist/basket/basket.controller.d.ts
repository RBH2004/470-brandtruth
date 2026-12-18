import type { SessionUser } from '../auth/session-user.js';
import { BasketService } from './basket.service.js';
import { OptimizeBasketDto, SaveBasketDto } from './dto/basket.dto.js';
export declare class BasketController {
    private readonly baskets;
    constructor(baskets: BasketService);
    demo(): Promise<{
        missing: string[];
        cheapestPerItem: {
            itemId: string;
            itemName: string;
            store: string;
            unitPrice: number;
            quantity: number;
            lineTotal: number;
        }[];
        singleStorePlan: import("../common/basket.service.js").BasketPlan | null;
        splitAcrossStoresPlan: import("../common/basket.service.js").BasketPlan | null;
        recommended: string | null;
        savings: number;
    }>;
    optimize(dto: OptimizeBasketDto): Promise<{
        missing: string[];
        cheapestPerItem: {
            itemId: string;
            itemName: string;
            store: string;
            unitPrice: number;
            quantity: number;
            lineTotal: number;
        }[];
        singleStorePlan: import("../common/basket.service.js").BasketPlan | null;
        splitAcrossStoresPlan: import("../common/basket.service.js").BasketPlan | null;
        recommended: string | null;
        savings: number;
    }>;
    list(user: SessionUser): Promise<{
        id: number;
        name: string;
        itemCount: number;
        updatedAt: Date;
    }[]>;
    create(user: SessionUser, dto: SaveBasketDto): Promise<{
        id: number;
        name: string;
        items: {
            variantId: number;
            quantity: number;
        }[];
        result: {
            missing: string[];
            cheapestPerItem: {
                itemId: string;
                itemName: string;
                store: string;
                unitPrice: number;
                quantity: number;
                lineTotal: number;
            }[];
            singleStorePlan: import("../common/basket.service.js").BasketPlan | null;
            splitAcrossStoresPlan: import("../common/basket.service.js").BasketPlan | null;
            recommended: string | null;
            savings: number;
        };
    }>;
    get(user: SessionUser, id: number): Promise<{
        id: number;
        name: string;
        items: {
            variantId: number;
            quantity: number;
        }[];
        result: {
            missing: string[];
            cheapestPerItem: {
                itemId: string;
                itemName: string;
                store: string;
                unitPrice: number;
                quantity: number;
                lineTotal: number;
            }[];
            singleStorePlan: import("../common/basket.service.js").BasketPlan | null;
            splitAcrossStoresPlan: import("../common/basket.service.js").BasketPlan | null;
            recommended: string | null;
            savings: number;
        };
    }>;
    update(user: SessionUser, id: number, dto: SaveBasketDto): Promise<{
        id: number;
        name: string;
        items: {
            variantId: number;
            quantity: number;
        }[];
        result: {
            missing: string[];
            cheapestPerItem: {
                itemId: string;
                itemName: string;
                store: string;
                unitPrice: number;
                quantity: number;
                lineTotal: number;
            }[];
            singleStorePlan: import("../common/basket.service.js").BasketPlan | null;
            splitAcrossStoresPlan: import("../common/basket.service.js").BasketPlan | null;
            recommended: string | null;
            savings: number;
        };
    }>;
    remove(user: SessionUser, id: number): Promise<{
        success: boolean;
    }>;
}
