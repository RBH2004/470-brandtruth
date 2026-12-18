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
import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException, Optional } from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { AuditService } from '../audit/audit.service.js';
import { PlanService } from '../brand-access/plan.service.js';
import { canDecide, emailMatchesDomain, isFreeMailDomain, normalizeDomain } from '../common/brand-rules.js';
import { ApplicationStatus, BrandApplication } from '../entities/brand.entities.js';
import { Brand } from '../entities/catalog.entities.js';
import { User, UserRole } from '../entities/user.entity.js';
import { NotificationService } from '../notification/notification.service.js';
import { EvidenceStorageService } from '../submission/evidence-storage.service.js';
let BrandApplicationService = class BrandApplicationService {
    dataSource;
    applications;
    brands;
    users;
    storage;
    plans;
    notifications;
    audit;
    constructor(dataSource, applications, brands, users, storage, plans, notifications, audit) {
        this.dataSource = dataSource;
        this.applications = applications;
        this.brands = brands;
        this.users = users;
        this.storage = storage;
        this.plans = plans;
        this.notifications = notifications;
        this.audit = audit;
    }
    async apply(user, dto, licence) {
        const fresh = await this.users.findOneByOrFail({ id: user.id });
        if (fresh.brandId)
            throw new ConflictException('You are already a member of a brand team.');
        if (fresh.role !== UserRole.Customer)
            throw new ForbiddenException('Only customer accounts can apply for a brand account.');
        if (await this.applications.existsBy({ applicantId: user.id, status: ApplicationStatus.Submitted })) {
            throw new ConflictException('You already have an application waiting for review.');
        }
        const domain = normalizeDomain(dto.officialDomain);
        if (!domain)
            throw new BadRequestException('Enter the brand\'s official web domain, e.g. pranfoods.com.');
        if (isFreeMailDomain(domain))
            throw new BadRequestException('A free email provider cannot be an official brand domain.');
        if (!emailMatchesDomain(dto.contactEmail, domain)) {
            throw new BadRequestException(`The contact email must be on the official domain (…@${domain}). This is how we check you work for the brand.`);
        }
        const existing = await this.brands.createQueryBuilder('b').where('LOWER(b.name) = :n', { n: dto.brandName.trim().toLowerCase() }).getOne();
        if (existing?.verified)
            throw new ConflictException(`${existing.name} already has a verified brand account. Ask its Brand Admin to invite you.`);
        if (!licence)
            throw new BadRequestException('Attach the trade licence (PDF or image) as proof of ownership.');
        this.storage.validate([licence]);
        const storedName = await this.storage.save(licence);
        const saved = await this.applications.save(this.applications.create({
            applicantId: user.id,
            brandName: dto.brandName.trim(),
            officialDomain: domain,
            contactEmail: dto.contactEmail.trim().toLowerCase(),
            tradeLicenceNumber: dto.tradeLicenceNumber.trim().toUpperCase(),
            licenceFile: storedName,
            licenceMimeType: licence.mimetype,
            note: dto.note?.trim() || null,
        }));
        return { success: true, message: 'Application submitted. A BrandTruth admin will review it.', application: this.toView(saved) };
    }
    async mine(userId) {
        const rows = await this.applications.find({ where: { applicantId: userId }, order: { createdAt: 'DESC' } });
        return rows.map((a) => this.toView(a));
    }
    async listForAdmin(status) {
        const rows = await this.applications.find({
            where: status ? { status } : {},
            relations: { applicant: true },
            order: { createdAt: 'DESC' },
        });
        return rows.map((a) => ({ ...this.toView(a), applicant: { id: a.applicant.id, name: a.applicant.name, email: a.applicant.email } }));
    }
    async decide(admin, id, dto) {
        const application = await this.applications.findOneBy({ id });
        if (!application)
            throw new NotFoundException('Application not found.');
        const check = canDecide(application.status, dto.decision, dto.reason);
        if (!check.ok)
            throw new BadRequestException(check.error);
        if (dto.decision === 'reject') {
            application.status = ApplicationStatus.Rejected;
            application.rejectionReason = dto.reason.trim();
            application.reviewedById = admin.id;
            application.reviewedAt = new Date();
            await this.applications.save(application);
            await this.audit?.record({ action: 'brand_application.rejected', entityType: 'brand_application', entityId: application.id, actor: admin, summary: `Rejected ${application.brandName}: ${application.rejectionReason}` });
            await this.notifications.notify(application.applicantId, 'brand', `Brand application for ${application.brandName} rejected`, `Reason: ${application.rejectionReason}`);
            return { success: true, status: application.status };
        }
        const brand = await this.dataSource.transaction(async (manager) => {
            let brand = await manager
                .getRepository(Brand)
                .createQueryBuilder('b')
                .where('LOWER(b.name) = :n', { n: application.brandName.toLowerCase() })
                .getOne();
            if (brand?.verified)
                throw new ConflictException(`${brand.name} was verified through another application.`);
            brand = brand ?? manager.create(Brand, { name: application.brandName });
            brand.verified = true;
            brand.officialDomain = application.officialDomain;
            brand.verifiedAt = new Date();
            brand = await manager.save(brand);
            await manager.update(User, application.applicantId, { role: UserRole.BrandAdmin, brandId: brand.id });
            application.status = ApplicationStatus.Approved;
            application.brandId = brand.id;
            application.reviewedById = admin.id;
            application.reviewedAt = new Date();
            await manager.save(application);
            await this.plans.subscriptionOf(brand.id, manager);
            await this.audit?.record({ action: 'brand_application.approved', entityType: 'brand_application', entityId: application.id, actor: admin, summary: `Approved ${brand.name} (${application.officialDomain})`, details: { brandId: brand.id, applicantId: application.applicantId } }, manager);
            return brand;
        });
        await this.notifications.notify(application.applicantId, 'brand', `${brand.name} is verified`, 'Your brand account was approved. The Brand tools are now in your sidebar. You are the Brand Admin and can invite analysts.');
        return { success: true, status: ApplicationStatus.Approved, brandId: brand.id };
    }
    async licenceFile(id) {
        const application = await this.applications.findOneBy({ id });
        if (!application?.licenceFile)
            throw new NotFoundException('No licence file.');
        return { path: this.storage.pathOf(application.licenceFile), mimeType: application.licenceMimeType ?? 'application/octet-stream' };
    }
    toView(a) {
        return {
            id: a.id,
            brandName: a.brandName,
            officialDomain: a.officialDomain,
            contactEmail: a.contactEmail,
            tradeLicenceNumber: a.tradeLicenceNumber,
            hasLicence: Boolean(a.licenceFile),
            note: a.note,
            status: a.status,
            rejectionReason: a.rejectionReason,
            reviewedAt: a.reviewedAt,
            createdAt: a.createdAt,
        };
    }
};
BrandApplicationService = __decorate([
    Injectable(),
    __param(0, InjectDataSource()),
    __param(1, InjectRepository(BrandApplication)),
    __param(2, InjectRepository(Brand)),
    __param(3, InjectRepository(User)),
    __param(7, Optional()),
    __metadata("design:paramtypes", [DataSource,
        Repository,
        Repository,
        Repository,
        EvidenceStorageService,
        PlanService,
        NotificationService,
        AuditService])
], BrandApplicationService);
export { BrandApplicationService };
//# sourceMappingURL=brand-application.service.js.map