var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var DemandEventService_1;
import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { createHash } from 'node:crypto';
import { DemandEvent } from '../entities/intelligence.entities.js';
export function actorKey(actor) {
    const raw = actor.userId ? `u:${actor.userId}` : `ip:${actor.ip ?? 'unknown'}`;
    return createHash('sha256').update(raw).digest('hex');
}
let DemandEventService = DemandEventService_1 = class DemandEventService {
    events;
    logger = new Logger(DemandEventService_1.name);
    constructor(events) {
        this.events = events;
    }
    async record(type, actor, data = {}) {
        try {
            await this.events.insert({
                type,
                actorKey: actorKey(actor),
                productId: data.productId ?? null,
                categoryId: data.categoryId ?? null,
                regionId: data.regionId ?? null,
                query: data.query ? data.query.slice(0, 120) : null,
                createdAt: new Date(),
            });
        }
        catch (error) {
            this.logger.warn(`Could not record ${type} event: ${error.message}`);
        }
    }
};
DemandEventService = DemandEventService_1 = __decorate([
    Injectable(),
    __param(0, InjectRepository(DemandEvent)),
    __metadata("design:paramtypes", [Function])
], DemandEventService);
export { DemandEventService };
//# sourceMappingURL=demand-event.service.js.map