import type { SessionUser } from '../auth/session-user.js';
import { CreateAlertDto, UpdateAlertDto } from './dto/watchlist.dto.js';
import { WatchlistAlertService } from './watchlist-alert.service.js';
export declare class WatchlistController {
    private readonly watchlist;
    constructor(watchlist: WatchlistAlertService);
    list(user: SessionUser): Promise<{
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
    create(user: SessionUser, dto: CreateAlertDto): Promise<{
        success: boolean;
        alert: import("../entities/engagement.entities.js").WatchlistAlert;
    }>;
    update(user: SessionUser, id: number, dto: UpdateAlertDto): Promise<{
        success: boolean;
        alert: import("../entities/engagement.entities.js").WatchlistAlert;
    }>;
    remove(user: SessionUser, id: number): Promise<{
        success: boolean;
        message: string;
    }>;
    runCheck(): Promise<{
        checked: number;
        fired: number;
        rearmed: number;
        at: string;
    }>;
}
