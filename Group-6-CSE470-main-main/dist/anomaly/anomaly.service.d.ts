import { DataSource, type EntityManager } from 'typeorm';
import { AuditService } from '../audit/audit.service.js';
import { ModerationFlag, PriceSubmission } from '../entities/community.entities.js';
import { MlClient } from '../ml/ml.client.js';
import { SubmissionOutcomeService } from '../submission/submission-outcome.service.js';
export interface PriceCheck {
    enoughData: boolean;
    points: number;
    outlier: boolean;
    z: number | null;
    mean: number | null;
    stdDev: number | null;
    isolationScore: number | null;
    method: 'z-score' | 'isolation-forest' | null;
    engine: 'ml' | 'rules';
}
export declare class AnomalyService {
    private readonly dataSource;
    private readonly outcome;
    private readonly ml?;
    private readonly audit?;
    private readonly logger;
    constructor(dataSource: DataSource, outcome: SubmissionOutcomeService, ml?: MlClient | undefined, audit?: AuditService | undefined);
    verifiedHistory(variantId: number, manager?: EntityManager, now?: Date): Promise<number[]>;
    checkPrice(price: number, history: number[]): Promise<PriceCheck>;
    assessVariantPrice(variantId: number, price: number, manager?: EntityManager): Promise<PriceCheck>;
    describe(check: PriceCheck): string;
    checkBurst(userId: number, now?: Date): Promise<ModerationFlag | null>;
    checkCollusion(voterId: number): Promise<ModerationFlag[]>;
    scheduledScan(): Promise<void>;
    scan(now?: Date): Promise<{
        outliers: number;
        bursts: number;
        collusion: number;
        scannedPending: number;
        at: string;
    }>;
    private confirmEdges;
    private raiseAccountFlag;
    evidenceSubmissions(flag: ModerationFlag): Promise<PriceSubmission[]>;
}
