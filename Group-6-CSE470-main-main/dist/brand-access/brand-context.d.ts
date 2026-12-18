export interface BrandContext {
    userId: number;
    userName: string;
    brandId: number;
    brandName: string;
    role: 'brand_admin' | 'brand_analyst';
    isAdmin: boolean;
}
declare module 'express' {
    interface Request {
        brandContext?: BrandContext;
    }
}
export declare const BRAND_ADMIN_KEY = "brandAdminOnly";
export declare const BrandAdminOnly: () => import("@nestjs/common").CustomDecorator<string>;
export declare const CurrentBrand: (...dataOrPipes: unknown[]) => ParameterDecorator;
