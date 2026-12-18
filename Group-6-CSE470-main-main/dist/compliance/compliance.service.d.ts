import { Repository } from 'typeorm';
import type { BrandContext } from '../brand-access/brand-context.js';
import { Listing, ProductVariant } from '../entities/catalog.entities.js';
import { MapRule, MapViolation, ViolationStatus } from '../entities/intelligence.entities.js';
import { User } from '../entities/user.entity.js';
import { NotificationService } from '../notification/notification.service.js';
import type { UpdateViolationDto, UpsertMapRuleDto, ViolationQueryDto } from './dto/compliance.dto.js';
export declare class ComplianceService {
    private readonly rules;
    private readonly violations;
    private readonly variants;
    private readonly listings;
    private readonly users;
    private readonly notifications;
    private readonly logger;
    constructor(rules: Repository<MapRule>, violations: Repository<MapViolation>, variants: Repository<ProductVariant>, listings: Repository<Listing>, users: Repository<User>, notifications: NotificationService);
    listRules(ctx: BrandContext): Promise<{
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
    upsertRule(ctx: BrandContext, variantId: number, dto: UpsertMapRuleDto): Promise<{
        success: boolean;
        rule: MapRule;
        scan: {
            rulesChecked: number;
            created: number;
            updated: number;
            cleared: number;
            at: string;
        };
    }>;
    deleteRule(ctx: BrandContext, variantId: number): Promise<{
        success: boolean;
    }>;
    scheduledScan(): Promise<void>;
    scan(brandId?: number, now?: Date): Promise<{
        rulesChecked: number;
        created: number;
        updated: number;
        cleared: number;
        at: string;
    }>;
    list(ctx: BrandContext, query: ViolationQueryDto): Promise<{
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
            status: ViolationStatus;
            stillBreaking: boolean;
            firstSeenAt: Date;
            lastSeenAt: Date;
            note: string | null;
        }[];
    }>;
    update(ctx: BrandContext, id: number, dto: UpdateViolationDto): Promise<{
        success: boolean;
        status: ViolationStatus;
    }>;
    private notifyTeam;
}
