import { type BrandContext } from '../brand-access/brand-context.js';
import { ComplianceService } from './compliance.service.js';
import { UpdateViolationDto, UpsertMapRuleDto, ViolationQueryDto } from './dto/compliance.dto.js';
export declare class ComplianceController {
    private readonly compliance;
    constructor(compliance: ComplianceService);
    rules(ctx: BrandContext): Promise<{
        variantId: number;
        productName: string;
        variant: string;
        sku: string | null;
        catalogMsrp: number | null;
        rule: {
            id: number;
            minAdvertisedPrice: number | null;
            msrp: number | null;
            active: boolean;
        } | null;
        openViolations: number;
    }[]>;
    upsert(ctx: BrandContext, variantId: number, dto: UpsertMapRuleDto): Promise<{
        success: boolean;
        rule: import("../entities/intelligence.entities.js").MapRule;
        scan: {
            rulesChecked: number;
            created: number;
            updated: number;
            cleared: number;
            at: string;
        };
    }>;
    remove(ctx: BrandContext, variantId: number): Promise<{
        success: boolean;
    }>;
    violations(ctx: BrandContext, query: ViolationQueryDto): Promise<{
        counts: {
            New: number;
            Acknowledged: number;
            Resolved: number;
        };
        violations: {
            id: number;
            productName: string;
            variant: string;
            store: string;
            channel: string;
            region: string;
            kind: "below_map" | "above_msrp";
            observedPrice: number;
            threshold: number;
            gapPercent: number;
            status: import("../entities/intelligence.entities.js").ViolationStatus;
            stillBreaking: boolean;
            firstSeenAt: Date;
            lastSeenAt: Date;
            note: string | null;
        }[];
    }>;
    update(ctx: BrandContext, id: number, dto: UpdateViolationDto): Promise<{
        success: boolean;
        status: import("../entities/intelligence.entities.js").ViolationStatus;
    }>;
    scan(ctx: BrandContext): Promise<{
        rulesChecked: number;
        created: number;
        updated: number;
        cleared: number;
        at: string;
    }>;
}
