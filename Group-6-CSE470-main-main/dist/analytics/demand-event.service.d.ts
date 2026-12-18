import type { Repository } from 'typeorm';
import { DemandEvent, type DemandEventType } from '../entities/intelligence.entities.js';
export interface DemandActor {
    userId?: number | null;
    ip?: string | null;
}
export declare function actorKey(actor: DemandActor): string;
export declare class DemandEventService {
    private readonly events;
    private readonly logger;
    constructor(events: Repository<DemandEvent>);
    record(type: DemandEventType, actor: DemandActor, data?: {
        productId?: number | null;
        categoryId?: number | null;
        regionId?: number | null;
        query?: string | null;
    }): Promise<void>;
}
