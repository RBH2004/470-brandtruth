import { DataSource, Repository } from 'typeorm';
import { AuditService } from '../audit/audit.service.js';
import type { SessionUser } from '../auth/session-user.js';
import { PlanService } from '../brand-access/plan.service.js';
import { ApplicationStatus, BrandApplication } from '../entities/brand.entities.js';
import { Brand } from '../entities/catalog.entities.js';
import { User } from '../entities/user.entity.js';
import { NotificationService } from '../notification/notification.service.js';
import { EvidenceStorageService, type UploadedEvidenceFile } from '../submission/evidence-storage.service.js';
import type { CreateBrandApplicationDto, DecideApplicationDto } from './dto/brand-account.dto.js';
export declare class BrandApplicationService {
    private readonly dataSource;
    private readonly applications;
    private readonly brands;
    private readonly users;
    private readonly storage;
    private readonly plans;
    private readonly notifications;
    private readonly audit?;
    constructor(dataSource: DataSource, applications: Repository<BrandApplication>, brands: Repository<Brand>, users: Repository<User>, storage: EvidenceStorageService, plans: PlanService, notifications: NotificationService, audit?: AuditService | undefined);
    apply(user: SessionUser, dto: CreateBrandApplicationDto, licence: UploadedEvidenceFile | undefined): Promise<{
        success: boolean;
        message: string;
        application: {
            id: number;
            brandName: string;
            officialDomain: string;
            contactEmail: string;
            tradeLicenceNumber: string;
            hasLicence: boolean;
            note: string | null;
            status: ApplicationStatus;
            rejectionReason: string | null;
            reviewedAt: Date | null;
            createdAt: Date;
        };
    }>;
    mine(userId: number): Promise<{
        id: number;
        brandName: string;
        officialDomain: string;
        contactEmail: string;
        tradeLicenceNumber: string;
        hasLicence: boolean;
        note: string | null;
        status: ApplicationStatus;
        rejectionReason: string | null;
        reviewedAt: Date | null;
        createdAt: Date;
    }[]>;
    listForAdmin(status?: ApplicationStatus): Promise<{
        applicant: {
            id: number;
            name: string;
            email: string;
        };
        id: number;
        brandName: string;
        officialDomain: string;
        contactEmail: string;
        tradeLicenceNumber: string;
        hasLicence: boolean;
        note: string | null;
        status: ApplicationStatus;
        rejectionReason: string | null;
        reviewedAt: Date | null;
        createdAt: Date;
    }[]>;
    decide(admin: SessionUser, id: number, dto: DecideApplicationDto): Promise<{
        success: boolean;
        status: ApplicationStatus.Rejected;
        brandId?: undefined;
    } | {
        success: boolean;
        status: ApplicationStatus;
        brandId: number;
    }>;
    licenceFile(id: number): Promise<{
        path: string;
        mimeType: string;
    }>;
    private toView;
}
