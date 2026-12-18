import { DataSource } from 'typeorm';
import { AuditService } from '../audit/audit.service.js';
import { ReputationService } from '../reputation/reputation.service.js';
export declare class ProvenanceService {
    private readonly dataSource;
    private readonly audit;
    private readonly reputation;
    constructor(dataSource: DataSource, audit: AuditService, reputation: ReputationService);
    forListing(listingId: number): Promise<Record<string, unknown>>;
    forObservation(observationId: number): Promise<Record<string, unknown>>;
    listingExists(id: number): Promise<boolean>;
}
