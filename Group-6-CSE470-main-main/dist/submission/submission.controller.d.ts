import type { Response } from 'express';
import type { SessionUser } from '../auth/session-user.js';
import { CreateSubmissionDto } from './dto/create-submission.dto.js';
import type { UploadedEvidenceFile } from './evidence-storage.service.js';
import { SubmissionService } from './submission.service.js';
export declare class SubmissionController {
    private readonly submissionService;
    constructor(submissionService: SubmissionService);
    create(user: SessionUser, dto: CreateSubmissionDto, files: UploadedEvidenceFile[] | undefined): Promise<{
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
            status: import("../entities/community.entities.js").SubmissionStatus;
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
    mine(user: SessionUser): Promise<{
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
        status: import("../entities/community.entities.js").SubmissionStatus;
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
    findOne(id: number): Promise<{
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
        status: import("../entities/community.entities.js").SubmissionStatus;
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
    evidence(id: number, evidenceId: number, res: Response): Promise<void>;
}
