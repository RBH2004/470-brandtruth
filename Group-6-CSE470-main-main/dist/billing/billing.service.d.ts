import { DataSource, Repository } from 'typeorm';
import type { BrandContext } from '../brand-access/brand-context.js';
import { PlanService } from '../brand-access/plan.service.js';
import { Invoice, PaymentAttempt, Plan } from '../entities/brand.entities.js';
import { CompetitorTrack, OrderUpload, PriceFeedUpload } from '../entities/intelligence.entities.js';
import { NotificationService } from '../notification/notification.service.js';
import type { UpgradeDto } from './dto/billing.dto.js';
export declare class BillingService {
    private readonly dataSource;
    private readonly plans;
    private readonly payments;
    private readonly invoices;
    private readonly tracks;
    private readonly feedUploads;
    private readonly orderUploads;
    private readonly planService;
    private readonly notifications;
    constructor(dataSource: DataSource, plans: Repository<Plan>, payments: Repository<PaymentAttempt>, invoices: Repository<Invoice>, tracks: Repository<CompetitorTrack>, feedUploads: Repository<PriceFeedUpload>, orderUploads: Repository<OrderUpload>, planService: PlanService, notifications: NotificationService);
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
    upgrade(ctx: BrandContext, dto: UpgradeDto, now?: Date): Promise<{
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
    private invoiceView;
}
