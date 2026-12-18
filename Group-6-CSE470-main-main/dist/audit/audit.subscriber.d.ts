import { type EntitySubscriberInterface } from 'typeorm';
import { AuditLog } from '../entities/governance.entities.js';
export declare class AuditLogSubscriber implements EntitySubscriberInterface<AuditLog> {
    listenTo(): typeof AuditLog;
    beforeUpdate(): void;
    beforeRemove(): void;
    beforeSoftRemove(): void;
}
