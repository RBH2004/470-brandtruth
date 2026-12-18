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
import { ForbiddenException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MoreThanOrEqual } from 'typeorm';
import { limitError } from '../common/billing-rules.js';
import { ExportRecord, Plan, Subscription } from '../entities/brand.entities.js';
let PlanService = class PlanService {
    plans;
    subscriptions;
    exports;
    constructor(plans, subscriptions, exports) {
        this.plans = plans;
        this.subscriptions = subscriptions;
        this.exports = exports;
    }
    async subscriptionOf(brandId, manager) {
        const subs = manager ? manager.getRepository(Subscription) : this.subscriptions;
        const existing = await subs.findOne({ where: { brandId }, relations: { plan: true } });
        if (existing)
            return existing;
        const plans = manager ? manager.getRepository(Plan) : this.plans;
        const free = await plans.findOneByOrFail({ code: 'free' });
        const created = await subs.save(subs.create({ brandId, planId: free.id, startedAt: new Date(), currentPeriodEnd: null }));
        created.plan = free;
        return created;
    }
    async planOf(brandId) {
        return (await this.subscriptionOf(brandId)).plan;
    }
    async assertUploadAllowed(brandId, bytes, rows) {
        const plan = await this.planOf(brandId);
        if (bytes > plan.maxUploadBytes) {
            throw new ForbiddenException(`This file is ${Math.ceil(bytes / 1024)} KB; your ${plan.name} plan allows ${Math.round(plan.maxUploadBytes / 1024)} KB per upload. Upgrade to Pro for larger files.`);
        }
        const error = limitError('rows per upload', 0, rows, plan.maxUploadRows, plan.name);
        if (error)
            throw new ForbiddenException(error);
    }
    async assertCompetitorSlot(brandId, tracked) {
        const plan = await this.planOf(brandId);
        const error = limitError('tracked competitors', tracked, 1, plan.maxCompetitors, plan.name);
        if (error)
            throw new ForbiddenException(error);
    }
    async exportsThisMonth(brandId, now = new Date()) {
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        return this.exports.countBy({ brandId, createdAt: MoreThanOrEqual(monthStart) });
    }
    async useExport(brandId, userId, report) {
        const plan = await this.planOf(brandId);
        const error = limitError('CSV exports per month', await this.exportsThisMonth(brandId), 1, plan.monthlyExports, plan.name);
        if (error)
            throw new ForbiddenException(error);
        await this.exports.save(this.exports.create({ brandId, userId, report }));
    }
};
PlanService = __decorate([
    Injectable(),
    __param(0, InjectRepository(Plan)),
    __param(1, InjectRepository(Subscription)),
    __param(2, InjectRepository(ExportRecord)),
    __metadata("design:paramtypes", [Function, Function, Function])
], PlanService);
export { PlanService };
//# sourceMappingURL=plan.service.js.map