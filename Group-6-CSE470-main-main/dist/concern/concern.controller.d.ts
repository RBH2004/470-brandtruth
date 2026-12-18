import type { SessionUser } from '../auth/session-user.js';
import { ConcernStatus } from '../entities/engagement.entities.js';
import { ConcernService } from './concern.service.js';
import { ConcernReplyDto, CreateConcernDto, RateConcernDto } from './dto/concern.dto.js';
export declare class ConcernController {
    private readonly concerns;
    constructor(concerns: ConcernService);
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
    create(user: SessionUser, dto: CreateConcernDto): Promise<{
        success: boolean;
        concern: {
            id: number;
            status: ConcernStatus;
        };
    }>;
    runEscalation(): Promise<{
        escalated: number;
        at: string;
    }>;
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
}
