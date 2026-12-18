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
import { BadRequestException, HttpException, HttpStatus, Injectable, NotFoundException } from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { randomUUID } from 'node:crypto';
import { DataSource, Repository } from 'typeorm';
import { PlanService } from '../brand-access/plan.service.js';
import { invoiceNumber, sandboxCharge } from '../common/billing-rules.js';
import { Invoice, PaymentAttempt, Plan, Subscription } from '../entities/brand.entities.js';
import { CompetitorTrack, OrderUpload, PriceFeedUpload } from '../entities/intelligence.entities.js';
import { NotificationService } from '../notification/notification.service.js';
const DAY_MS = 24 * 60 * 60 * 1000;
let BillingService = class BillingService {
    dataSource;
    plans;
    payments;
    invoices;
    tracks;
    feedUploads;
    orderUploads;
    planService;
    notifications;
    constructor(dataSource, plans, payments, invoices, tracks, feedUploads, orderUploads, planService, notifications) {
        this.dataSource = dataSource;
        this.plans = plans;
        this.payments = payments;
        this.invoices = invoices;
        this.tracks = tracks;
        this.feedUploads = feedUploads;
        this.orderUploads = orderUploads;
        this.planService = planService;
        this.notifications = notifications;
    }
    async overview(ctx) {
        const subscription = await this.planService.subscriptionOf(ctx.brandId);
        const [plans, invoices, payments, tracked, exportsUsed, lastFeed, lastOrders] = await Promise.all([
            this.plans.find({ order: { priceMonthly: 'ASC' } }),
            this.invoices.find({ where: { brandId: ctx.brandId }, order: { issuedAt: 'DESC' } }),
            this.payments.find({ where: { brandId: ctx.brandId }, order: { createdAt: 'DESC' }, take: 10 }),
            this.tracks.countBy({ brandId: ctx.brandId }),
            this.planService.exportsThisMonth(ctx.brandId),
            this.feedUploads.findOne({ where: { brandId: ctx.brandId }, order: { createdAt: 'DESC' } }),
            this.orderUploads.findOne({ where: { brandId: ctx.brandId }, order: { createdAt: 'DESC' } }),
        ]);
        const plan = subscription.plan;
        return {
            current: { code: plan.code, name: plan.name, startedAt: subscription.startedAt, currentPeriodEnd: subscription.currentPeriodEnd },
            plans: plans.map((p) => ({ code: p.code, name: p.name, description: p.description, priceMonthly: p.priceMonthly, maxCompetitors: p.maxCompetitors, maxUploadRows: p.maxUploadRows, maxUploadBytes: p.maxUploadBytes, monthlyExports: p.monthlyExports })),
            usage: {
                trackedCompetitors: { used: tracked, limit: plan.maxCompetitors },
                exportsThisMonth: { used: exportsUsed, limit: plan.monthlyExports },
                uploadRows: { lastUpload: Math.max(lastFeed?.totalRows ?? 0, (lastOrders?.acceptedRows ?? 0) + (lastOrders?.rejectedRows ?? 0)), limit: plan.maxUploadRows },
                uploadSize: { limit: plan.maxUploadBytes },
            },
            invoices: invoices.map((i) => this.invoiceView(i)),
            payments: payments.map((p) => ({ id: p.id, planCode: p.planCode, amount: p.amount, cardLast4: p.cardLast4, status: p.status, failureReason: p.failureReason, createdAt: p.createdAt })),
            sandboxCards: [
                { number: '4242 4242 4242 4242', result: 'succeeds' },
                { number: '4000 0000 0000 0002', result: 'declined' },
                { number: '4000 0000 0000 9995', result: 'insufficient funds' },
            ],
        };
    }
    async upgrade(ctx, dto, now = new Date()) {
        const subscription = await this.planService.subscriptionOf(ctx.brandId);
        if (subscription.plan.code === dto.planCode)
            throw new BadRequestException(`You are already on the ${subscription.plan.name} plan.`);
        const plan = await this.plans.findOneBy({ code: dto.planCode });
        if (!plan)
            throw new NotFoundException('Unknown plan.');
        const [month, year] = dto.expiry.split('/').map(Number);
        if (new Date(2000 + year, month, 1) <= now)
            throw new BadRequestException('This card has expired.');
        const digits = dto.cardNumber.replace(/\D/g, '');
        const reference = `sbx_${randomUUID().slice(0, 18)}`;
        const result = sandboxCharge(digits, reference);
        const payment = await this.payments.save(this.payments.create({ brandId: ctx.brandId, userId: ctx.userId, planCode: plan.code, amount: plan.priceMonthly, cardLast4: digits.slice(-4), status: result.status, failureReason: result.status === 'failed' ? result.reason : null, reference }));
        if (result.status === 'failed') {
            throw new HttpException({ statusCode: 402, message: `Payment failed: ${result.reason} Your plan was not changed.`, paymentId: payment.id }, HttpStatus.PAYMENT_REQUIRED);
        }
        const invoice = await this.dataSource.transaction(async (manager) => {
            const periodEnd = new Date(now.getTime() + 30 * DAY_MS);
            await manager.update(Subscription, subscription.id, { planId: plan.id, startedAt: now, currentPeriodEnd: periodEnd });
            const yearStart = new Date(now.getFullYear(), 0, 1);
            const sequence = (await manager.getRepository(Invoice).createQueryBuilder('i').where('i.issuedAt >= :yearStart', { yearStart }).getCount()) + 1;
            return manager.save(manager.create(Invoice, {
                number: invoiceNumber(now, sequence),
                brandId: ctx.brandId,
                paymentId: payment.id,
                planCode: plan.code,
                description: `BrandTruth ${plan.name} plan, 1 month`,
                amount: plan.priceMonthly,
                periodStart: now,
                periodEnd,
                billedTo: `${ctx.brandName} (${dto.cardholder.trim()})`,
            }));
        });
        await this.notifications.notify(ctx.userId, 'brand', `Upgraded to ${plan.name}`, `Payment of ৳${plan.priceMonthly} succeeded. Invoice ${invoice.number}.`);
        return { success: true, message: `Payment succeeded. ${ctx.brandName} is now on the ${plan.name} plan.`, invoice: this.invoiceView(invoice) };
    }
    async downgrade(ctx) {
        const subscription = await this.planService.subscriptionOf(ctx.brandId);
        if (subscription.plan.code === 'free')
            throw new BadRequestException('You are already on the Free plan.');
        const free = await this.plans.findOneByOrFail({ code: 'free' });
        await this.dataSource.getRepository(Subscription).update(subscription.id, { planId: free.id, startedAt: new Date(), currentPeriodEnd: null });
        return { success: true, message: 'Switched to the Free plan. Free limits apply to new competitors, uploads and exports.' };
    }
    async invoice(ctx, id) {
        const invoice = await this.invoices.findOneBy({ id, brandId: ctx.brandId });
        if (!invoice)
            throw new NotFoundException('Invoice not found.');
        const payment = await this.payments.findOneBy({ id: invoice.paymentId });
        return { ...this.invoiceView(invoice), payment: payment && { reference: payment.reference, cardLast4: payment.cardLast4, paidAt: payment.createdAt } };
    }
    invoiceView(i) {
        return { id: i.id, number: i.number, description: i.description, planCode: i.planCode, amount: i.amount, periodStart: i.periodStart, periodEnd: i.periodEnd, billedTo: i.billedTo, issuedAt: i.issuedAt };
    }
};
BillingService = __decorate([
    Injectable(),
    __param(0, InjectDataSource()),
    __param(1, InjectRepository(Plan)),
    __param(2, InjectRepository(PaymentAttempt)),
    __param(3, InjectRepository(Invoice)),
    __param(4, InjectRepository(CompetitorTrack)),
    __param(5, InjectRepository(PriceFeedUpload)),
    __param(6, InjectRepository(OrderUpload)),
    __metadata("design:paramtypes", [DataSource,
        Repository,
        Repository,
        Repository,
        Repository,
        Repository,
        Repository,
        PlanService,
        NotificationService])
], BillingService);
export { BillingService };
//# sourceMappingURL=billing.service.js.map