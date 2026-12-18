import { Repository } from 'typeorm';
import { WatchlistService } from '../common/watchlist.service.js';
import { Listing, Product } from '../entities/catalog.entities.js';
import { WatchlistAlert } from '../entities/engagement.entities.js';
import { DemandEventService } from '../analytics/demand-event.service.js';
import { NotificationService } from '../notification/notification.service.js';
import type { CreateAlertDto, UpdateAlertDto } from './dto/watchlist.dto.js';
export declare class WatchlistAlertService {
    private readonly alerts;
    private readonly products;
    private readonly listings;
    private readonly rule;
    private readonly notifications;
    private readonly demand?;
    private readonly logger;
    constructor(alerts: Repository<WatchlistAlert>, products: Repository<Product>, listings: Repository<Listing>, rule: WatchlistService, notifications: NotificationService, demand?: DemandEventService | undefined);
    list(userId: number): Promise<{
        id: number;
        productId: number;
        productName: string;
        productSlug: string;
        targetPrice: number | null;
        percentageDrop: number | null;
        baselinePrice: number | null;
        threshold: number | null;
        currentVerifiedPrice: number | null;
        triggered: boolean;
        active: boolean;
        status: string;
        lastTriggeredAt: Date | null;
        lastCheckedAt: Date | null;
    }[]>;
    create(userId: number, dto: CreateAlertDto): Promise<{
        success: boolean;
        alert: WatchlistAlert;
    }>;
    update(userId: number, id: number, dto: UpdateAlertDto): Promise<{
        success: boolean;
        alert: WatchlistAlert;
    }>;
    remove(userId: number, id: number): Promise<{
        success: boolean;
        message: string;
    }>;
    scheduledCheck(): Promise<void>;
    checkAll(now?: Date): Promise<{
        checked: number;
        fired: number;
        rearmed: number;
        at: string;
    }>;
    lowestVerifiedPrices(productIds: number[]): Promise<Map<number, number>>;
    private requireExactlyOneThreshold;
}
