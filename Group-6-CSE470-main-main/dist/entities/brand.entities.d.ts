import { type Relation } from 'typeorm';
import { Brand } from './catalog.entities.js';
import { User } from './user.entity.js';
export declare enum ApplicationStatus {
    Submitted = "Submitted",
    Approved = "Approved",
    Rejected = "Rejected"
}
export declare class BrandApplication {
    id: number;
    applicantId: number;
    applicant: Relation<User>;
    brandName: string;
    officialDomain: string;
    contactEmail: string;
    tradeLicenceNumber: string;
    licenceFile: string | null;
    licenceMimeType: string | null;
    note: string | null;
    status: ApplicationStatus;
    rejectionReason: string | null;
    brandId: number | null;
    reviewedById: number | null;
    reviewedAt: Date | null;
    createdAt: Date;
}
export declare class BrandInvite {
    id: number;
    brandId: number;
    brand: Relation<Brand>;
    email: string;
    token: string;
    invitedById: number;
    expiresAt: Date;
    acceptedAt: Date | null;
    acceptedById: number | null;
    revokedAt: Date | null;
    createdAt: Date;
}
export declare class Plan {
    id: number;
    code: string;
    name: string;
    description: string;
    priceMonthly: number;
    maxCompetitors: number;
    maxUploadRows: number;
    maxUploadBytes: number;
    monthlyExports: number;
}
export declare class Subscription {
    id: number;
    brandId: number;
    brand: Relation<Brand>;
    planId: number;
    plan: Relation<Plan>;
    startedAt: Date;
    currentPeriodEnd: Date | null;
}
export declare class PaymentAttempt {
    id: number;
    brandId: number;
    userId: number;
    planCode: string;
    amount: number;
    cardLast4: string;
    status: 'succeeded' | 'failed';
    failureReason: string | null;
    reference: string;
    createdAt: Date;
}
export declare class Invoice {
    id: number;
    number: string;
    brandId: number;
    brand: Relation<Brand>;
    paymentId: number;
    planCode: string;
    description: string;
    amount: number;
    periodStart: Date;
    periodEnd: Date;
    billedTo: string;
    issuedAt: Date;
}
export declare class ExportRecord {
    id: number;
    brandId: number;
    userId: number;
    report: string;
    createdAt: Date;
}
