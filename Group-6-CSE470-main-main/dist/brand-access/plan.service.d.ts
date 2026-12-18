import { type EntityManager, type Repository } from 'typeorm';
import { ExportRecord, Plan, Subscription } from '../entities/brand.entities.js';
export declare class PlanService {
    private readonly plans;
    private readonly subscriptions;
    private readonly exports;
    constructor(plans: Repository<Plan>, subscriptions: Repository<Subscription>, exports: Repository<ExportRecord>);
    subscriptionOf(brandId: number, manager?: EntityManager): Promise<Subscription>;
    planOf(brandId: number): Promise<Plan>;
    assertUploadAllowed(brandId: number, bytes: number, rows: number): Promise<void>;
    assertCompetitorSlot(brandId: number, tracked: number): Promise<void>;
    exportsThisMonth(brandId: number, now?: Date): Promise<number>;
    useExport(brandId: number, userId: number, report: string): Promise<void>;
}
