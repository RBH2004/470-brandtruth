import { type BrandContext } from '../brand-access/brand-context.js';
import { BillingService } from './billing.service.js';
import { UpgradeDto } from './dto/billing.dto.js';
export declare class BillingController {
    private readonly billing;
    constructor(billing: BillingService);
    overview(ctx: BrandContext): Promise<{
        current: {
            code: string;
            name: string;
            startedAt: Date;
            currentPeriodEnd: Date | null;
        };
        plans: {
            code: string;
            name: string;
            description: string;
            priceMonthly: number;
            maxCompetitors: number;
            maxUploadRows: number;
            maxUploadBytes: number;
            monthlyExports: number;
        }[];
        usage: {
            trackedCompetitors: {
                used: number;
                limit: number;
            };
            exportsThisMonth: {
                used: number;
                limit: number;
            };
            uploadRows: {
                lastUpload: number;
                limit: number;
            };
            uploadSize: {
                limit: number;
            };
        };
        invoices: {
            id: number;
            number: string;
            description: string;
            planCode: string;
            amount: number;
            periodStart: Date;
            periodEnd: Date;
            billedTo: string;
            issuedAt: Date;
        }[];
        payments: {
            id: number;
            planCode: string;
            amount: number;
            cardLast4: string;
            status: "failed" | "succeeded";
            failureReason: string | null;
            createdAt: Date;
        }[];
        sandboxCards: {
            number: string;
            result: string;
        }[];
    }>;
    upgrade(ctx: BrandContext, dto: UpgradeDto): Promise<{
        success: boolean;
        message: string;
        invoice: {
            id: number;
            number: string;
            description: string;
            planCode: string;
            amount: number;
            periodStart: Date;
            periodEnd: Date;
            billedTo: string;
            issuedAt: Date;
        };
    }>;
    downgrade(ctx: BrandContext): Promise<{
        success: boolean;
        message: string;
    }>;
    invoice(ctx: BrandContext, id: number): Promise<{
        payment: {
            reference: string;
            cardLast4: string;
            paidAt: Date;
        } | null;
        id: number;
        number: string;
        description: string;
        planCode: string;
        amount: number;
        periodStart: Date;
        periodEnd: Date;
        billedTo: string;
        issuedAt: Date;
    }>;
}
