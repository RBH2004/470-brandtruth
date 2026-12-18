import type { EntityManager, Repository } from 'typeorm';
import { Notification } from '../entities/engagement.entities.js';
import { User } from '../entities/user.entity.js';
import { MailService } from './mail.service.js';
export declare class NotificationService {
    private readonly notifications;
    private readonly users;
    private readonly mail;
    constructor(notifications: Repository<Notification>, users: Repository<User>, mail: MailService);
    notify(userId: number, kind: Notification['kind'], title: string, body: string, manager?: EntityManager): Promise<Notification>;
    list(userId: number): Promise<{
        unread: number;
        items: Notification[];
    }>;
    markRead(userId: number, id: number): Promise<{
        success: boolean;
    }>;
    markAllRead(userId: number): Promise<{
        success: boolean;
    }>;
}
