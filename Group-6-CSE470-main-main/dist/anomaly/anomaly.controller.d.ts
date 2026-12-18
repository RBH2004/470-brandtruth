import { AnomalyService } from './anomaly.service.js';
export declare class CheckPriceDto {
    variantId: number;
    price: number;
}
export declare class AnomalyController {
    private readonly anomaly;
    constructor(anomaly: AnomalyService);
    scan(): Promise<{
        outliers: number;
        bursts: number;
        collusion: number;
        scannedPending: number;
        at: string;
    }>;
    check(dto: CheckPriceDto): Promise<import("./anomaly.service.js").PriceCheck>;
}
