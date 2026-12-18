import { ApiService } from './api.service.js';
export declare class ApiController {
    private readonly apiService;
    constructor(apiService: ApiService);
    health(): {
        status: string;
        service: string;
        database: string;
        timestamp: string;
    };
    pythonStatus(): Promise<any>;
    predictDiscount(body: {
        claimedOriginalPrice: number;
        currentPrice: number;
        history?: any[];
        productId?: number;
    }): Promise<any>;
}
