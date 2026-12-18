import { DiscountService } from '../discount/discount.service.js';
export declare class ApiService {
    private readonly discountService;
    constructor(discountService: DiscountService);
    checkPythonHealth(): Promise<any>;
    predictFakeDiscountWithPython(claimedOriginalPrice: number, currentPrice: number, history?: any[], productId?: number): Promise<any>;
}
