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
import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { randomBytes } from 'node:crypto';
import { In, IsNull, Repository } from 'typeorm';
import { PlanService } from '../brand-access/plan.service.js';
import { inviteExpiresAt, inviteState } from '../common/brand-rules.js';
import { BrandApplication, BrandInvite } from '../entities/brand.entities.js';
import { Brand } from '../entities/catalog.entities.js';
import { User, UserRole } from '../entities/user.entity.js';
import { NotificationService } from '../notification/notification.service.js';
let BrandTeamService = class BrandTeamService {
    invites;
    applications;
    brands;
    users;
    plans;
    notifications;
    constructor(invites, applications, brands, users, plans, notifications) {
        this.invites = invites;
        this.applications = applications;
        this.brands = brands;
        this.users = users;
        this.plans = plans;
        this.notifications = notifications;
    }
    async workspace(ctx) {
        const brand = await this.brands.findOneByOrFail({ id: ctx.brandId });
        const [members, invites, subscription, application] = await Promise.all([
            this.users.find({ where: { brandId: ctx.brandId, role: In([UserRole.BrandAdmin, UserRole.BrandAnalyst]) }, order: { role: 'ASC', name: 'ASC' } }),
            this.invites.find({ where: { brandId: ctx.brandId }, order: { createdAt: 'DESC' }, take: 20 }),
            this.plans.subscriptionOf(ctx.brandId),
            this.applications.findOne({ where: { brandId: ctx.brandId }, order: { reviewedAt: 'DESC' } }),
        ]);
        const now = new Date();
        return {
            brand: { id: brand.id, name: brand.name, officialDomain: brand.officialDomain, verifiedAt: brand.verifiedAt },
            me: { id: ctx.userId, role: ctx.role, isAdmin: ctx.isAdmin },
            plan: { code: subscription.plan.code, name: subscription.plan.name },
            application: application ? { id: application.id, status: application.status, tradeLicenceNumber: application.tradeLicenceNumber, reviewedAt: application.reviewedAt } : null,
            members: members.map((m) => ({ id: m.id, name: m.name, email: m.email, role: m.role, joinedAt: m.createdAt })),
            invites: invites.map((i) => ({ id: i.id, email: i.email, state: inviteState(i, now), expiresAt: i.expiresAt, createdAt: i.createdAt, link: ctx.isAdmin && inviteState(i, now) === 'Pending' ? this.link(i.token) : undefined })),
        };
    }
    async invite(ctx, rawEmail) {
        const email = rawEmail.trim().toLowerCase();
        const existingUser = await this.users.findOneBy({ email });
        if (existingUser?.brandId === ctx.brandId)
            throw new ConflictException('This person is already on your team.');
        if (existingUser?.brandId)
            throw new ConflictException('This person already belongs to another brand team.');
        const open = await this.invites.find({ where: { brandId: ctx.brandId, email, acceptedAt: IsNull(), revokedAt: IsNull() } });
        if (open.some((i) => inviteState(i) === 'Pending'))
            throw new ConflictException('There is already a pending invite for this email.');
        const now = new Date();
        const invite = await this.invites.save(this.invites.create({ brandId: ctx.brandId, email, token: randomBytes(24).toString('hex'), invitedById: ctx.userId, expiresAt: inviteExpiresAt(now) }));
        if (existingUser) {
            await this.notifications.notify(existingUser.id, 'brand', `${ctx.brandName} invited you as an analyst`, `Open "Brand account" in BrandTruth to accept. The invite expires on ${invite.expiresAt.toUTCString()}.`);
        }
        return { success: true, message: `Invite created for ${email}. It expires in 72 hours.`, link: this.link(invite.token), expiresAt: invite.expiresAt };
    }
    async revoke(ctx, inviteId) {
        const invite = await this.invites.findOneBy({ id: inviteId, brandId: ctx.brandId });
        if (!invite)
            throw new NotFoundException('Invite not found.');
        if (inviteState(invite) !== 'Pending')
            throw new BadRequestException(`This invite is already ${inviteState(invite).toLowerCase()}.`);
        invite.revokedAt = new Date();
        await this.invites.save(invite);
        return { success: true };
    }
    async removeMember(ctx, userId) {
        const member = await this.users.findOneBy({ id: userId, brandId: ctx.brandId });
        if (!member)
            throw new NotFoundException('Team member not found.');
        if (member.role !== UserRole.BrandAnalyst)
            throw new ForbiddenException('Only analysts can be removed here. A Brand Admin cannot remove themselves.');
        await this.users.update(member.id, { role: UserRole.Customer, brandId: null });
        await this.notifications.notify(member.id, 'brand', `You were removed from ${ctx.brandName}`, 'Your account is a customer account again.');
        return { success: true };
    }
    async myInvites(user) {
        const rows = await this.invites.find({ where: { email: user.email.toLowerCase(), acceptedAt: IsNull(), revokedAt: IsNull() }, relations: { brand: true }, order: { createdAt: 'DESC' } });
        return rows.filter((i) => inviteState(i) === 'Pending').map((i) => ({ token: i.token, brand: i.brand.name, expiresAt: i.expiresAt }));
    }
    async accept(user, token) {
        const invite = await this.invites.findOne({ where: { token }, relations: { brand: true } });
        if (!invite)
            throw new NotFoundException('Invite not found.');
        const state = inviteState(invite);
        if (state !== 'Pending')
            throw new BadRequestException(`This invite is ${state.toLowerCase()}.${state === 'Expired' ? ' Invites expire after 72 hours; ask for a new one.' : ''}`);
        if (invite.email !== user.email.toLowerCase())
            throw new ForbiddenException('This invite was sent to a different email address.');
        const fresh = await this.users.findOneByOrFail({ id: user.id });
        if (fresh.brandId)
            throw new ConflictException('You already belong to a brand team.');
        if (fresh.role !== UserRole.Customer)
            throw new ForbiddenException('Staff accounts cannot join a brand team.');
        await this.users.update(user.id, { role: UserRole.BrandAnalyst, brandId: invite.brandId });
        invite.acceptedAt = new Date();
        invite.acceptedById = user.id;
        await this.invites.save(invite);
        return { success: true, message: `You joined ${invite.brand.name} as a Brand Analyst.` };
    }
    link(token) {
        return `/app/#/brand-account?invite=${token}`;
    }
};
BrandTeamService = __decorate([
    Injectable(),
    __param(0, InjectRepository(BrandInvite)),
    __param(1, InjectRepository(BrandApplication)),
    __param(2, InjectRepository(Brand)),
    __param(3, InjectRepository(User)),
    __metadata("design:paramtypes", [Repository,
        Repository,
        Repository,
        Repository,
        PlanService,
        NotificationService])
], BrandTeamService);
export { BrandTeamService };
//# sourceMappingURL=brand-team.service.js.map