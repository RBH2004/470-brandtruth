import { DataSource, Repository } from 'typeorm';
import type { BrandContext } from '../brand-access/brand-context.js';
import { PlanService } from '../brand-access/plan.service.js';
import { ComplianceService } from '../compliance/compliance.service.js';
import { AuditService } from '../audit/audit.service.js';
import { Category, Channel, Product, ProductVariant, Store, Unit } from '../entities/catalog.entities.js';
import { OfficialPrice, PriceFeedUpload, type FeedRowReport } from '../entities/intelligence.entities.js';
import type { CreateBrandProductDto, UpdateVariantDto, UploadCsvDto, VariantDto } from './dto/brand-catalog.dto.js';
export declare class BrandCatalogService {
    private readonly dataSource;
    private readonly products;
    private readonly variants;
    private readonly categories;
    private readonly units;
    private readonly channels;
    private readonly stores;
    private readonly uploads;
    private readonly officialPrices;
    private readonly plans;
    private readonly compliance;
    private readonly audit?;
    constructor(dataSource: DataSource, products: Repository<Product>, variants: Repository<ProductVariant>, categories: Repository<Category>, units: Repository<Unit>, channels: Repository<Channel>, stores: Repository<Store>, uploads: Repository<PriceFeedUpload>, officialPrices: Repository<OfficialPrice>, plans: PlanService, compliance: ComplianceService, audit?: AuditService | undefined);
    catalog(ctx: BrandContext): Promise<{
        products: {
            id: number;
            name: string;
            slug: string;
            category: string;
            variants: {
                id: number;
                label: string;
                quantity: number;
                unit: string;
                sku: string | null;
                gtin: string | null;
                msrp: number | null;
                listings: number;
                officialPrices: number;
            }[];
        }[];
        categories: {
            id: number;
            name: string;
        }[];
        units: string[];
        channels: string[];
        stores: {
            name: string;
            channel: string;
            own: boolean;
        }[];
    }>;
    createProduct(ctx: BrandContext, dto: CreateBrandProductDto): Promise<{
        success: boolean;
        product: {
            id: number;
            name: string;
            slug: string;
        };
        variantId: number;
    }>;
    addVariant(ctx: BrandContext, productId: number, dto: VariantDto): Promise<{
        success: boolean;
        variantId: number;
    }>;
    updateVariant(ctx: BrandContext, variantId: number, dto: UpdateVariantDto): Promise<{
        success: boolean;
    }>;
    uploadFeed(ctx: BrandContext, dto: UploadCsvDto, now?: Date): Promise<{
        success: boolean;
        upload: {
            id: number;
            fileName: string;
            totalRows: number;
            importedRows: number;
            updatedRows: number;
            rejectedRows: number;
            createdAt: Date;
        };
        report: FeedRowReport[];
        mapScan: {
            rulesChecked: number;
            created: number;
            updated: number;
            cleared: number;
            at: string;
        } | null;
    }>;
    uploadHistory(ctx: BrandContext): Promise<{
        id: number;
        fileName: string;
        totalRows: number;
        importedRows: number;
        updatedRows: number;
        rejectedRows: number;
        createdAt: Date;
    }[]>;
    uploadReport(ctx: BrandContext, id: number): Promise<{
        upload: {
            id: number;
            fileName: string;
            totalRows: number;
            importedRows: number;
            updatedRows: number;
            rejectedRows: number;
            createdAt: Date;
        };
        report: FeedRowReport[];
    }>;
    officialPriceList(ctx: BrandContext): Promise<{
        id: number;
        productName: string;
        variant: string;
        sku: string | null;
        store: string;
        channel: string;
        price: number;
        updatedAt: Date;
    }[]>;
    template(ctx: BrandContext): Promise<string>;
    private saveVariant;
    private lookups;
    private applyOfficialPrice;
    private toUploadView;
}
