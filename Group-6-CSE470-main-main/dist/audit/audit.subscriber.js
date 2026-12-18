var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { EventSubscriber } from 'typeorm';
import { AuditLog } from '../entities/governance.entities.js';
let AuditLogSubscriber = class AuditLogSubscriber {
    listenTo() {
        return AuditLog;
    }
    beforeUpdate() {
        throw new Error('Audit log entries cannot be changed.');
    }
    beforeRemove() {
        throw new Error('Audit log entries cannot be deleted.');
    }
    beforeSoftRemove() {
        throw new Error('Audit log entries cannot be deleted.');
    }
};
AuditLogSubscriber = __decorate([
    EventSubscriber()
], AuditLogSubscriber);
export { AuditLogSubscriber };
//# sourceMappingURL=audit.subscriber.js.map