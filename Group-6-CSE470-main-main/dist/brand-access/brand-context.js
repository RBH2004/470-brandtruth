import { createParamDecorator, SetMetadata } from '@nestjs/common';
export const BRAND_ADMIN_KEY = 'brandAdminOnly';
export const BrandAdminOnly = () => SetMetadata(BRAND_ADMIN_KEY, true);
export const CurrentBrand = createParamDecorator((_data, ctx) => {
    const request = ctx.switchToHttp().getRequest();
    return request.brandContext;
});
//# sourceMappingURL=brand-context.js.map