import { Repository } from 'typeorm';
import type { SessionUser } from '../auth/session-user.js';
import { Product } from '../entities/catalog.entities.js';
import { Concern, ConcernMessage, ConcernStatus } from '../entities/engagement.entities.js';
import { User } from '../entities/user.entity.js';
import { NotificationService } from '../notification/notification.service.js';
import { SentimentClient } from '../review/sentiment.client.js';
import type { ConcernReplyDto, CreateConcernDto, RateConcernDto } from './dto/concern.dto.js';
export declare class ConcernService {
    private readonly concerns;
    private readonly messages;
    private readonly products;
    private readonly users;
    private readonly notifications;
    private readonly ml;
    private readonly logger;
    constructor(concerns: Repository<Concern>, messages: Repository<ConcernMessage>, products: Repository<Product>, users: Repository<User>, notifications: NotificationService, ml: SentimentClient);
    create(user: SessionUser, dto: CreateConcernDto): Promise<{
        success: boolean;
        concern: {
            id: number;
            status: ConcernStatus;
        };
    }>;
    list(user: SessionUser, status?: ConcernStatus): Promise<{
        id: number;
        customerLabel: string;
        customerName: string | undefined;
        productId: number;
        productName: string;
        brand: string;
        type: string;
        message: string;
        status: ConcernStatus;
        replyRating: number | null;
        createdAt: Date;
        escalatedAt: Date | null;
        escalatesAt: Date | null;
    }[]>;
    thread(user: SessionUser, id: number): Promise<{
        concern: {
            id: number;
            customerLabel: string;
            customerName: string | undefined;
            productId: number;
            productName: string;
            brand: string;
            type: string;
            message: string;
            status: ConcernStatus;
            replyRating: number | null;
            createdAt: Date;
            escalatedAt: Date | null;
            escalatesAt: Date | null;
        };
        messages: {
            id: number;
            author: string;
            body: string;
            time: Date;
        }[];
    }>;
    reply(user: SessionUser, id: number, dto: ConcernReplyDto): Promise<{
        success: boolean;
        status: ConcernStatus.Open | ConcernStatus.Responded | ConcernStatus.Escalated;
    }>;
    resolve(user: SessionUser, id: number): Promise<{
        success: boolean;
        status: ConcernStatus.Resolved;
    }>;
    rate(user: SessionUser, id: number, dto: RateConcernDto): Promise<{
        success: boolean;
        replyRating: number;
    }>;
    scheduledEscalation(): Promise<void>;
    escalateOverdue(now?: Date): Promise<{
        escalated: number;
        at: string;
    }>;
    private sideOf;
    private brandIdOf;
    private loadAccessible;
    private toView;
}
