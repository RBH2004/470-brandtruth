import { DataSource, Repository } from 'typeorm';
import type { BrandContext } from '../brand-access/brand-context.js';
import { PlanService } from '../brand-access/plan.service.js';
import { Product, ProductVariant } from '../entities/catalog.entities.js';
import { OrderRecord, OrderUpload } from '../entities/intelligence.entities.js';
import type { UploadCsvDto } from '../brand-catalog/dto/brand-catalog.dto.js';
export declare function storageHash(customerId: string): string;
export declare class GatewayService {
    private readonly dataSource;
    private readonly uploads;
    private readonly records;
    private readonly variants;
    private readonly products;
    private readonly plans;
    constructor(dataSource: DataSource, uploads: Repository<OrderUpload>, records: Repository<OrderRecord>, variants: Repository<ProductVariant>, products: Repository<Product>, plans: PlanService);
    upload(ctx: BrandContext, dto: UploadCsvDto, now?: Date): Promise<{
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
    uploadsList(ctx: BrandContext): Promise<{
        id: number;
        fileName: string;
        acceptedRows: number;
        rejectedRows: number;
        createdAt: Date;
    }[]>;
    deleteUpload(ctx: BrandContext, id: number): Promise<{
        success: boolean;
    }>;
    scores(ctx: BrandContext, uploadId?: number): Promise<{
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
    sampleCsv(ctx: BrandContext): Promise<string>;
    private toUploadView;
}
