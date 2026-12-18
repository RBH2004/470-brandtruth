import { type BrandContext } from '../brand-access/brand-context.js';
import { UploadCsvDto } from '../brand-catalog/dto/brand-catalog.dto.js';
import { GatewayService } from './gateway.service.js';
export declare class GatewayController {
    private readonly gateway;
    constructor(gateway: GatewayService);
    scores(ctx: BrandContext, uploadId?: string): Promise<{
        summary: {
            orders: number;
            customers: number;
            from: string | null;
            to: string | null;
            repeatWindowDays: 90;
        };
        top: {
            productName: string;
            paths: {
                toProductName: string;
                toProductId: number;
                customers: number;
            }[];
            productId: number;
            firstBuyers: number;
            firstPurchaseShare: number;
            repeatRate: number;
            avgFollowOnSpend: number;
            normalizedFollowOn: number;
            score: number;
            rank: number;
        }[];
    }>;
    uploads(ctx: BrandContext): Promise<{
        id: number;
        fileName: string;
        acceptedRows: number;
        rejectedRows: number;
        createdAt: Date;
    }[]>;
    upload(ctx: BrandContext, dto: UploadCsvDto): Promise<{
        success: boolean;
        upload: {
            id: number;
            fileName: string;
            acceptedRows: number;
            rejectedRows: number;
            createdAt: Date;
        };
        rejected: {
            line: number;
            reason: string;
        }[];
    }>;
    remove(ctx: BrandContext, id: number): Promise<{
        success: boolean;
    }>;
    sample(ctx: BrandContext): Promise<string>;
}
