import { type BrandContext } from '../brand-access/brand-context.js';
import { BrandCatalogService } from './brand-catalog.service.js';
import { CreateBrandProductDto, UpdateVariantDto, UploadCsvDto, VariantDto } from './dto/brand-catalog.dto.js';
export declare class BrandCatalogController {
    private readonly catalog;
    constructor(catalog: BrandCatalogService);
    list(ctx: BrandContext): Promise<{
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
    addVariant(ctx: BrandContext, id: number, dto: VariantDto): Promise<{
        success: boolean;
        variantId: number;
    }>;
    updateVariant(ctx: BrandContext, id: number, dto: UpdateVariantDto): Promise<{
        success: boolean;
    }>;
    upload(ctx: BrandContext, dto: UploadCsvDto): Promise<{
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
        report: import("../entities/intelligence.entities.js").FeedRowReport[];
        mapScan: {
            rulesChecked: number;
            created: number;
            updated: number;
            cleared: number;
            at: string;
        } | null;
    }>;
    uploads(ctx: BrandContext): Promise<{
        id: number;
        fileName: string;
        totalRows: number;
        importedRows: number;
        updatedRows: number;
        rejectedRows: number;
        createdAt: Date;
    }[]>;
    report(ctx: BrandContext, id: number): Promise<{
        upload: {
            id: number;
            fileName: string;
            totalRows: number;
            importedRows: number;
            updatedRows: number;
            rejectedRows: number;
            createdAt: Date;
        };
        report: import("../entities/intelligence.entities.js").FeedRowReport[];
    }>;
    template(ctx: BrandContext): Promise<string>;
    officialPrices(ctx: BrandContext): Promise<{
        id: number;
        productName: string;
        variant: string;
        sku: string | null;
        store: string;
        channel: string;
        price: number;
        updatedAt: Date;
    }[]>;
}
