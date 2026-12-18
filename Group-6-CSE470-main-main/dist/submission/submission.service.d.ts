import { DataSource, Repository } from 'typeorm';
import { AnomalyService } from '../anomaly/anomaly.service.js';
import { AuditService } from '../audit/audit.service.js';
import { Listing, ProductVariant, Store } from '../entities/catalog.entities.js';
import { Evidence, PriceSubmission, SubmissionStatus } from '../entities/community.entities.js';
import type { SessionUser } from '../auth/session-user.js';
import type { CreateSubmissionDto } from './dto/create-submission.dto.js';
import { EvidenceStorageService, type UploadedEvidenceFile } from './evidence-storage.service.js';
import { SubmissionOutcomeService } from './submission-outcome.service.js';
export declare class SubmissionService {
    private readonly dataSource;
    private readonly submissions;
    private readonly variants;
    private readonly stores;
    private readonly listings;
    private readonly evidence;
    private readonly evidenceStorage;
    private readonly outcome;
    private readonly anomaly?;
    private readonly audit?;
    constructor(dataSource: DataSource, submissions: Repository<PriceSubmission>, variants: Repository<ProductVariant>, stores: Repository<Store>, listings: Repository<Listing>, evidence: Repository<Evidence>, evidenceStorage: EvidenceStorageService, outcome: SubmissionOutcomeService, anomaly?: AnomalyService | undefined, audit?: AuditService | undefined);
    create(user: SessionUser, dto: CreateSubmissionDto, files: UploadedEvidenceFile[]): Promise<{
        success: boolean;
        flagged: boolean;
        message: string;
        submission: {
            id: number;
            productId: number;
            productName: string;
            variantLabel: string;
            store: string;
            channel: string;
            region: string;
            price: number;
            observedAt: Date;
            date: string;
            status: SubmissionStatus;
            note: string | null;
            referenceMedian: number | null;
            deviationPercent: number | null;
            flagReason: string | null;
            confirmScore: number;
            disputeCount: number;
            threshold: 3;
            submittedBy: {
                id: number;
                name: string;
                trustScore: number;
            } | null;
            evidence: {
                id: number;
                kind: "photo" | "receipt";
                originalName: string;
                url: string;
            }[];
            createdAt: Date;
            decidedAt: Date | null;
        };
    }>;
    listMine(userId: number): Promise<{
        id: number;
        productId: number;
        productName: string;
        variantLabel: string;
        store: string;
        channel: string;
        region: string;
        price: number;
        observedAt: Date;
        date: string;
        status: SubmissionStatus;
        note: string | null;
        referenceMedian: number | null;
        deviationPercent: number | null;
        flagReason: string | null;
        confirmScore: number;
        disputeCount: number;
        threshold: 3;
        submittedBy: {
            id: number;
            name: string;
            trustScore: number;
        } | null;
        evidence: {
            id: number;
            kind: "photo" | "receipt";
            originalName: string;
            url: string;
        }[];
        createdAt: Date;
        decidedAt: Date | null;
    }[]>;
    findView(id: number): Promise<{
        id: number;
        productId: number;
        productName: string;
        variantLabel: string;
        store: string;
        channel: string;
        region: string;
        price: number;
        observedAt: Date;
        date: string;
        status: SubmissionStatus;
        note: string | null;
        referenceMedian: number | null;
        deviationPercent: number | null;
        flagReason: string | null;
        confirmScore: number;
        disputeCount: number;
        threshold: 3;
        submittedBy: {
            id: number;
            name: string;
            trustScore: number;
        } | null;
        evidence: {
            id: number;
            kind: "photo" | "receipt";
            originalName: string;
            url: string;
        }[];
        createdAt: Date;
        decidedAt: Date | null;
    }>;
    formOptions(): Promise<{
        variants: {
            id: number;
            productId: number;
            label: string;
            brand: string;
        }[];
        stores: {
            id: number;
            name: string;
            channel: string;
            region: string;
        }[];
    }>;
    getEvidenceFile(submissionId: number, evidenceId: number): Promise<{
        path: string;
        mimeType: string;
        originalName: string;
    }>;
    private assertObservedAtAllowed;
    private assertNotDuplicate;
    private verifiedMedian;
    private findOrCreateListing;
}
