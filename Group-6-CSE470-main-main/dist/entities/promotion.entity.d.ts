import { type Relation } from 'typeorm';
import { Listing } from './catalog.entities.js';
export declare class Promotion {
    id: number;
    listingId: number;
    listing: Relation<Listing>;
    title: string;
    claimedOriginalPrice: number;
    promoPrice: number;
    startsAt: Date;
    endsAt: Date;
    brandId: number | null;
    precheckVerdict: string | null;
    warningAcknowledged: boolean;
    createdById: number | null;
    createdAt: Date;
}
