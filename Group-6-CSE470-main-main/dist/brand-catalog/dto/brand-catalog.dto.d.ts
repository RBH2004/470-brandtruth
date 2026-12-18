export declare class VariantDto {
    label: string;
    quantity: number;
    unit: string;
    sku?: string;
    gtin?: string;
    msrp?: number;
}
export declare class CreateBrandProductDto {
    name: string;
    categoryId: number;
    description?: string;
    variant: VariantDto;
}
export declare class UpdateVariantDto {
    label?: string;
    sku?: string;
    gtin?: string;
    msrp?: number;
}
export declare class UploadCsvDto {
    fileName: string;
    csv: string;
}
