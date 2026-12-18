import { Repository } from 'typeorm';
import { PriceNormalizationService } from '../common/price-normalization.service.js';
import { Product } from '../entities/catalog.entities.js';
import { PriceObservation } from '../entities/price-observation.entity.js';
import type { NormalizeOfferDto } from './dto/normalize.dto.js';
export declare class ChannelGapService {
    private readonly products;
    private readonly observations;
    private readonly normalization;
    constructor(products: Repository<Product>, observations: Repository<PriceObservation>, normalization: PriceNormalizationService);
    normalize(dto: NormalizeOfferDto): {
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
    forProduct(slug: string, days?: number): Promise<{
        product: {
            id: number;
            name: string;
            slug: string;
        };
        windowDays: number;
        method: string;
        variants: {
            onlineMedian: number | null;
            onlinePoints: number;
            regions: import("../common/reconciliation.js").RegionGap[];
            variantId: number;
            label: string;
            unit: string;
            stores: {
                store: string;
                channel: string;
                channelKind: "online" | "in_store";
                region: string;
                shelfPrice: number;
                deliveryFee: number;
                effectivePrice: number;
                observedAt: Date;
            }[];
        }[];
    }>;
}
