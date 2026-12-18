import { DataSource, Repository } from 'typeorm';
import { BasketOptimizerService } from '../common/basket.service.js';
import { Listing, ProductVariant } from '../entities/catalog.entities.js';
import { Basket } from '../entities/engagement.entities.js';
import type { BasketItemDto, SaveBasketDto } from './dto/basket.dto.js';
export declare class BasketService {
    private readonly dataSource;
    private readonly baskets;
    private readonly variants;
    private readonly listings;
    private readonly optimizer;
    constructor(dataSource: DataSource, baskets: Repository<Basket>, variants: Repository<ProductVariant>, listings: Repository<Listing>, optimizer: BasketOptimizerService);
    list(userId: number): Promise<{
        id: number;
        name: string;
        itemCount: number;
        updatedAt: Date;
    }[]>;
    create(userId: number, dto: SaveBasketDto): Promise<{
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
    update(userId: number, id: number, dto: SaveBasketDto): Promise<{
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
    remove(userId: number, id: number): Promise<{
        success: boolean;
    }>;
    get(userId: number, id: number): Promise<{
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
    optimize(items: Array<Pick<BasketItemDto, 'variantId' | 'quantity'>>): Promise<{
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
    private toOptimizerItems;
    private mergeItems;
    private requireVariants;
}
