import type { SessionUser } from '../auth/session-user.js';
import { NotificationService } from './notification.service.js';
export declare class NotificationController {
    private readonly notifications;
    constructor(notifications: NotificationService);
    list(user: SessionUser): Promise<{
        unread: number;
        items: import("../entities/engagement.entities.js").Notification[];
    }>;
    readAll(user: SessionUser): Promise<{
        success: boolean;
    }>;
    read(user: SessionUser, id: number): Promise<{
        success: boolean;
    }>;
}
