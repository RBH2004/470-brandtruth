import { ProvenanceService } from './provenance.service.js';
export declare class ProvenanceController {
    private readonly provenance;
    constructor(provenance: ProvenanceService);
    forListing(id: number): Promise<Record<string, unknown>>;
    forObservation(id: number): Promise<Record<string, unknown>>;
}
