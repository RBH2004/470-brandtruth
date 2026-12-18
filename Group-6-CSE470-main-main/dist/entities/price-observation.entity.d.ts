import { type Relation } from 'typeorm';
import { Listing } from './catalog.entities.js';
export declare enum ObservationSource {
    Seed = "seed",
    Community = "community",
    Moderator = "moderator",
    Brand = "brand",
    Import = "import"
}
export declare class PriceObservation {
    id: number;
    listingId: number;
    listing: Relation<Listing>;
    price: number;
    observedAt: Date;
    verified: boolean;
    source: ObservationSource;
    submissionId: number | null;
    createdAt: Date;
}
