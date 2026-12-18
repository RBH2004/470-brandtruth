import { type EntityManager } from 'typeorm';
import { User } from '../../entities/index.js';
import type { StoreSeed } from './catalog-data.js';
export interface BrandSeedContext {
    users: Record<string, User>;
    passwordHash: string;
    storeSeeds: StoreSeed[];
}
export declare function seedBrandFeatures(manager: EntityManager, ctx: BrandSeedContext): Promise<void>;
