import { type Relation } from 'typeorm';
import { Product, ProductVariant } from './catalog.entities.js';
import { User } from './user.entity.js';
export declare class WatchlistAlert {
    id: number;
    userId: number;
    user: Relation<User>;
    productId: number;
    product: Relation<Product>;
    targetPrice: number | null;
    percentageDrop: number | null;
    baselinePrice: number | null;
    triggered: boolean;
    active: boolean;
    lastTriggeredAt: Date | null;
    lastCheckedAt: Date | null;
    lastCheckedPrice: number | null;
    createdAt: Date;
}
export declare class Notification {
    id: number;
    userId: number;
    user: Relation<User>;
    kind: 'price_alert' | 'concern' | 'brand' | 'moderation' | 'account';
    title: string;
    body: string;
    read: boolean;
    emailed: boolean;
    createdAt: Date;
}
export declare enum ConcernStatus {
    Open = "Open",
    Responded = "Responded",
    Resolved = "Resolved",
    Escalated = "Escalated"
}
export declare class Concern {
    id: number;
    userId: number;
    user: Relation<User>;
    productId: number;
    product: Relation<Product>;
    type: string;
    message: string;
    status: ConcernStatus;
    firstBrandReplyAt: Date | null;
    escalatedAt: Date | null;
    resolvedAt: Date | null;
    replyRating: number | null;
    sentiment: 'positive' | 'neutral' | 'negative' | null;
    sentimentSource: 'ml' | 'rules' | null;
    createdAt: Date;
    updatedAt: Date;
    messages: Relation<ConcernMessage[]>;
}
export declare class ConcernMessage {
    id: number;
    concernId: number;
    concern: Relation<Concern>;
    authorId: number | null;
    authorLabel: string;
    body: string;
    createdAt: Date;
}
export declare class Review {
    id: number;
    userId: number;
    user: Relation<User>;
    productId: number;
    product: Relation<Product>;
    rating: number;
    valueRating: number | null;
    comment: string;
    sentiment: 'positive' | 'neutral' | 'negative' | null;
    sentimentConfidence: number | null;
    sentimentSource: 'ml' | 'rules' | null;
    hidden: boolean;
    createdAt: Date;
    updatedAt: Date;
}
export declare enum ReportStatus {
    Open = "Open",
    Kept = "Kept",
    Removed = "Removed"
}
export declare class ReviewReport {
    id: number;
    reviewId: number;
    review: Relation<Review>;
    reporterId: number;
    reporter: Relation<User>;
    reason: string;
    status: ReportStatus;
    resolvedById: number | null;
    resolvedAt: Date | null;
    createdAt: Date;
}
export declare class Basket {
    id: number;
    userId: number;
    user: Relation<User>;
    name: string;
    items: Relation<BasketItem[]>;
    createdAt: Date;
    updatedAt: Date;
}
export declare class BasketItem {
    id: number;
    basketId: number;
    basket: Relation<Basket>;
    variantId: number;
    variant: Relation<ProductVariant>;
    quantity: number;
}
