var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, Unique, UpdateDateColumn, } from 'typeorm';
import { Product, ProductVariant } from './catalog.entities.js';
import { decimalTransformer, moneyColumn } from './column-transformers.js';
import { User } from './user.entity.js';
let WatchlistAlert = class WatchlistAlert {
    id;
    userId;
    user;
    productId;
    product;
    targetPrice;
    percentageDrop;
    baselinePrice;
    triggered;
    active;
    lastTriggeredAt;
    lastCheckedAt;
    lastCheckedPrice;
    createdAt;
};
__decorate([
    PrimaryGeneratedColumn(),
    __metadata("design:type", Number)
], WatchlistAlert.prototype, "id", void 0);
__decorate([
    Column(),
    __metadata("design:type", Number)
], WatchlistAlert.prototype, "userId", void 0);
__decorate([
    ManyToOne(() => User, { nullable: false }),
    JoinColumn({ name: 'userId' }),
    __metadata("design:type", Object)
], WatchlistAlert.prototype, "user", void 0);
__decorate([
    Column(),
    __metadata("design:type", Number)
], WatchlistAlert.prototype, "productId", void 0);
__decorate([
    ManyToOne(() => Product, { nullable: false, onDelete: 'CASCADE' }),
    JoinColumn({ name: 'productId' }),
    __metadata("design:type", Object)
], WatchlistAlert.prototype, "product", void 0);
__decorate([
    Column({ ...moneyColumn, nullable: true }),
    __metadata("design:type", Object)
], WatchlistAlert.prototype, "targetPrice", void 0);
__decorate([
    Column({ type: 'decimal', precision: 5, scale: 2, nullable: true, transformer: decimalTransformer }),
    __metadata("design:type", Object)
], WatchlistAlert.prototype, "percentageDrop", void 0);
__decorate([
    Column({ ...moneyColumn, nullable: true }),
    __metadata("design:type", Object)
], WatchlistAlert.prototype, "baselinePrice", void 0);
__decorate([
    Column({ default: false }),
    __metadata("design:type", Boolean)
], WatchlistAlert.prototype, "triggered", void 0);
__decorate([
    Column({ default: true }),
    __metadata("design:type", Boolean)
], WatchlistAlert.prototype, "active", void 0);
__decorate([
    Column({ type: 'datetime', nullable: true }),
    __metadata("design:type", Object)
], WatchlistAlert.prototype, "lastTriggeredAt", void 0);
__decorate([
    Column({ type: 'datetime', nullable: true }),
    __metadata("design:type", Object)
], WatchlistAlert.prototype, "lastCheckedAt", void 0);
__decorate([
    Column({ ...moneyColumn, nullable: true }),
    __metadata("design:type", Object)
], WatchlistAlert.prototype, "lastCheckedPrice", void 0);
__decorate([
    CreateDateColumn(),
    __metadata("design:type", Date)
], WatchlistAlert.prototype, "createdAt", void 0);
WatchlistAlert = __decorate([
    Entity('watchlist_alerts')
], WatchlistAlert);
export { WatchlistAlert };
let Notification = class Notification {
    id;
    userId;
    user;
    kind;
    title;
    body;
    read;
    emailed;
    createdAt;
};
__decorate([
    PrimaryGeneratedColumn(),
    __metadata("design:type", Number)
], Notification.prototype, "id", void 0);
__decorate([
    Column(),
    __metadata("design:type", Number)
], Notification.prototype, "userId", void 0);
__decorate([
    ManyToOne(() => User, { nullable: false }),
    JoinColumn({ name: 'userId' }),
    __metadata("design:type", Object)
], Notification.prototype, "user", void 0);
__decorate([
    Column({ type: 'simple-enum', enum: ['price_alert', 'concern', 'brand', 'moderation', 'account'] }),
    __metadata("design:type", String)
], Notification.prototype, "kind", void 0);
__decorate([
    Column({ length: 140 }),
    __metadata("design:type", String)
], Notification.prototype, "title", void 0);
__decorate([
    Column({ type: 'text' }),
    __metadata("design:type", String)
], Notification.prototype, "body", void 0);
__decorate([
    Column({ default: false }),
    __metadata("design:type", Boolean)
], Notification.prototype, "read", void 0);
__decorate([
    Column({ default: false }),
    __metadata("design:type", Boolean)
], Notification.prototype, "emailed", void 0);
__decorate([
    CreateDateColumn(),
    __metadata("design:type", Date)
], Notification.prototype, "createdAt", void 0);
Notification = __decorate([
    Entity('notifications'),
    Index(['userId', 'read'])
], Notification);
export { Notification };
export var ConcernStatus;
(function (ConcernStatus) {
    ConcernStatus["Open"] = "Open";
    ConcernStatus["Responded"] = "Responded";
    ConcernStatus["Resolved"] = "Resolved";
    ConcernStatus["Escalated"] = "Escalated";
})(ConcernStatus || (ConcernStatus = {}));
let Concern = class Concern {
    id;
    userId;
    user;
    productId;
    product;
    type;
    message;
    status;
    firstBrandReplyAt;
    escalatedAt;
    resolvedAt;
    replyRating;
    sentiment;
    sentimentSource;
    createdAt;
    updatedAt;
    messages;
};
__decorate([
    PrimaryGeneratedColumn(),
    __metadata("design:type", Number)
], Concern.prototype, "id", void 0);
__decorate([
    Column(),
    __metadata("design:type", Number)
], Concern.prototype, "userId", void 0);
__decorate([
    ManyToOne(() => User, { nullable: false }),
    JoinColumn({ name: 'userId' }),
    __metadata("design:type", Object)
], Concern.prototype, "user", void 0);
__decorate([
    Column(),
    __metadata("design:type", Number)
], Concern.prototype, "productId", void 0);
__decorate([
    ManyToOne(() => Product, { nullable: false, onDelete: 'CASCADE' }),
    JoinColumn({ name: 'productId' }),
    __metadata("design:type", Object)
], Concern.prototype, "product", void 0);
__decorate([
    Column({ length: 80 }),
    __metadata("design:type", String)
], Concern.prototype, "type", void 0);
__decorate([
    Column({ type: 'text' }),
    __metadata("design:type", String)
], Concern.prototype, "message", void 0);
__decorate([
    Column({ type: 'simple-enum', enum: ConcernStatus, default: ConcernStatus.Open }),
    __metadata("design:type", String)
], Concern.prototype, "status", void 0);
__decorate([
    Column({ type: 'datetime', nullable: true }),
    __metadata("design:type", Object)
], Concern.prototype, "firstBrandReplyAt", void 0);
__decorate([
    Column({ type: 'datetime', nullable: true }),
    __metadata("design:type", Object)
], Concern.prototype, "escalatedAt", void 0);
__decorate([
    Column({ type: 'datetime', nullable: true }),
    __metadata("design:type", Object)
], Concern.prototype, "resolvedAt", void 0);
__decorate([
    Column({ type: 'int', nullable: true }),
    __metadata("design:type", Object)
], Concern.prototype, "replyRating", void 0);
__decorate([
    Column({ type: 'simple-enum', enum: ['positive', 'neutral', 'negative'], nullable: true }),
    __metadata("design:type", Object)
], Concern.prototype, "sentiment", void 0);
__decorate([
    Column({ type: 'varchar', length: 10, nullable: true }),
    __metadata("design:type", Object)
], Concern.prototype, "sentimentSource", void 0);
__decorate([
    CreateDateColumn(),
    __metadata("design:type", Date)
], Concern.prototype, "createdAt", void 0);
__decorate([
    UpdateDateColumn(),
    __metadata("design:type", Date)
], Concern.prototype, "updatedAt", void 0);
__decorate([
    OneToMany(() => ConcernMessage, (message) => message.concern),
    __metadata("design:type", Object)
], Concern.prototype, "messages", void 0);
Concern = __decorate([
    Entity('concerns')
], Concern);
export { Concern };
let ConcernMessage = class ConcernMessage {
    id;
    concernId;
    concern;
    authorId;
    authorLabel;
    body;
    createdAt;
};
__decorate([
    PrimaryGeneratedColumn(),
    __metadata("design:type", Number)
], ConcernMessage.prototype, "id", void 0);
__decorate([
    Column(),
    __metadata("design:type", Number)
], ConcernMessage.prototype, "concernId", void 0);
__decorate([
    ManyToOne(() => Concern, (concern) => concern.messages, { nullable: false, onDelete: 'CASCADE' }),
    JoinColumn({ name: 'concernId' }),
    __metadata("design:type", Object)
], ConcernMessage.prototype, "concern", void 0);
__decorate([
    Column({ type: 'int', nullable: true }),
    __metadata("design:type", Object)
], ConcernMessage.prototype, "authorId", void 0);
__decorate([
    Column({ length: 40 }),
    __metadata("design:type", String)
], ConcernMessage.prototype, "authorLabel", void 0);
__decorate([
    Column({ type: 'text' }),
    __metadata("design:type", String)
], ConcernMessage.prototype, "body", void 0);
__decorate([
    CreateDateColumn(),
    __metadata("design:type", Date)
], ConcernMessage.prototype, "createdAt", void 0);
ConcernMessage = __decorate([
    Entity('concern_messages')
], ConcernMessage);
export { ConcernMessage };
let Review = class Review {
    id;
    userId;
    user;
    productId;
    product;
    rating;
    valueRating;
    comment;
    sentiment;
    sentimentConfidence;
    sentimentSource;
    hidden;
    createdAt;
    updatedAt;
};
__decorate([
    PrimaryGeneratedColumn(),
    __metadata("design:type", Number)
], Review.prototype, "id", void 0);
__decorate([
    Column(),
    __metadata("design:type", Number)
], Review.prototype, "userId", void 0);
__decorate([
    ManyToOne(() => User, { nullable: false }),
    JoinColumn({ name: 'userId' }),
    __metadata("design:type", Object)
], Review.prototype, "user", void 0);
__decorate([
    Column(),
    __metadata("design:type", Number)
], Review.prototype, "productId", void 0);
__decorate([
    ManyToOne(() => Product, { nullable: false, onDelete: 'CASCADE' }),
    JoinColumn({ name: 'productId' }),
    __metadata("design:type", Object)
], Review.prototype, "product", void 0);
__decorate([
    Column({ type: 'int' }),
    __metadata("design:type", Number)
], Review.prototype, "rating", void 0);
__decorate([
    Column({ type: 'int', nullable: true }),
    __metadata("design:type", Object)
], Review.prototype, "valueRating", void 0);
__decorate([
    Column({ type: 'text' }),
    __metadata("design:type", String)
], Review.prototype, "comment", void 0);
__decorate([
    Column({ type: 'simple-enum', enum: ['positive', 'neutral', 'negative'], nullable: true }),
    __metadata("design:type", Object)
], Review.prototype, "sentiment", void 0);
__decorate([
    Column({ type: 'decimal', precision: 4, scale: 3, nullable: true, transformer: decimalTransformer }),
    __metadata("design:type", Object)
], Review.prototype, "sentimentConfidence", void 0);
__decorate([
    Column({ type: 'varchar', length: 10, nullable: true }),
    __metadata("design:type", Object)
], Review.prototype, "sentimentSource", void 0);
__decorate([
    Column({ default: false }),
    __metadata("design:type", Boolean)
], Review.prototype, "hidden", void 0);
__decorate([
    CreateDateColumn(),
    __metadata("design:type", Date)
], Review.prototype, "createdAt", void 0);
__decorate([
    UpdateDateColumn(),
    __metadata("design:type", Date)
], Review.prototype, "updatedAt", void 0);
Review = __decorate([
    Entity('reviews'),
    Unique(['userId', 'productId'])
], Review);
export { Review };
export var ReportStatus;
(function (ReportStatus) {
    ReportStatus["Open"] = "Open";
    ReportStatus["Kept"] = "Kept";
    ReportStatus["Removed"] = "Removed";
})(ReportStatus || (ReportStatus = {}));
let ReviewReport = class ReviewReport {
    id;
    reviewId;
    review;
    reporterId;
    reporter;
    reason;
    status;
    resolvedById;
    resolvedAt;
    createdAt;
};
__decorate([
    PrimaryGeneratedColumn(),
    __metadata("design:type", Number)
], ReviewReport.prototype, "id", void 0);
__decorate([
    Column(),
    __metadata("design:type", Number)
], ReviewReport.prototype, "reviewId", void 0);
__decorate([
    ManyToOne(() => Review, { nullable: false, onDelete: 'CASCADE' }),
    JoinColumn({ name: 'reviewId' }),
    __metadata("design:type", Object)
], ReviewReport.prototype, "review", void 0);
__decorate([
    Column(),
    __metadata("design:type", Number)
], ReviewReport.prototype, "reporterId", void 0);
__decorate([
    ManyToOne(() => User, { nullable: false }),
    JoinColumn({ name: 'reporterId' }),
    __metadata("design:type", Object)
], ReviewReport.prototype, "reporter", void 0);
__decorate([
    Column({ length: 300 }),
    __metadata("design:type", String)
], ReviewReport.prototype, "reason", void 0);
__decorate([
    Column({ type: 'simple-enum', enum: ReportStatus, default: ReportStatus.Open }),
    __metadata("design:type", String)
], ReviewReport.prototype, "status", void 0);
__decorate([
    Column({ type: 'int', nullable: true }),
    __metadata("design:type", Object)
], ReviewReport.prototype, "resolvedById", void 0);
__decorate([
    Column({ type: 'datetime', nullable: true }),
    __metadata("design:type", Object)
], ReviewReport.prototype, "resolvedAt", void 0);
__decorate([
    CreateDateColumn(),
    __metadata("design:type", Date)
], ReviewReport.prototype, "createdAt", void 0);
ReviewReport = __decorate([
    Entity('review_reports'),
    Unique(['reviewId', 'reporterId'])
], ReviewReport);
export { ReviewReport };
let Basket = class Basket {
    id;
    userId;
    user;
    name;
    items;
    createdAt;
    updatedAt;
};
__decorate([
    PrimaryGeneratedColumn(),
    __metadata("design:type", Number)
], Basket.prototype, "id", void 0);
__decorate([
    Column(),
    __metadata("design:type", Number)
], Basket.prototype, "userId", void 0);
__decorate([
    ManyToOne(() => User, { nullable: false }),
    JoinColumn({ name: 'userId' }),
    __metadata("design:type", Object)
], Basket.prototype, "user", void 0);
__decorate([
    Column({ length: 80 }),
    __metadata("design:type", String)
], Basket.prototype, "name", void 0);
__decorate([
    OneToMany(() => BasketItem, (item) => item.basket, { cascade: true }),
    __metadata("design:type", Object)
], Basket.prototype, "items", void 0);
__decorate([
    CreateDateColumn(),
    __metadata("design:type", Date)
], Basket.prototype, "createdAt", void 0);
__decorate([
    UpdateDateColumn(),
    __metadata("design:type", Date)
], Basket.prototype, "updatedAt", void 0);
Basket = __decorate([
    Entity('baskets')
], Basket);
export { Basket };
let BasketItem = class BasketItem {
    id;
    basketId;
    basket;
    variantId;
    variant;
    quantity;
};
__decorate([
    PrimaryGeneratedColumn(),
    __metadata("design:type", Number)
], BasketItem.prototype, "id", void 0);
__decorate([
    Column(),
    __metadata("design:type", Number)
], BasketItem.prototype, "basketId", void 0);
__decorate([
    ManyToOne(() => Basket, (basket) => basket.items, { nullable: false, onDelete: 'CASCADE' }),
    JoinColumn({ name: 'basketId' }),
    __metadata("design:type", Object)
], BasketItem.prototype, "basket", void 0);
__decorate([
    Column(),
    __metadata("design:type", Number)
], BasketItem.prototype, "variantId", void 0);
__decorate([
    ManyToOne(() => ProductVariant, { nullable: false, onDelete: 'CASCADE' }),
    JoinColumn({ name: 'variantId' }),
    __metadata("design:type", Object)
], BasketItem.prototype, "variant", void 0);
__decorate([
    Column({ type: 'int' }),
    __metadata("design:type", Number)
], BasketItem.prototype, "quantity", void 0);
BasketItem = __decorate([
    Entity('basket_items'),
    Unique(['basketId', 'variantId'])
], BasketItem);
export { BasketItem };
//# sourceMappingURL=engagement.entities.js.map