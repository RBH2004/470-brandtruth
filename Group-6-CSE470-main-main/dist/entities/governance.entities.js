var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { BeforeRemove, BeforeUpdate, Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn, Unique, } from 'typeorm';
import { ProductVariant, Store } from './catalog.entities.js';
import { decimalTransformer, moneyColumn } from './column-transformers.js';
import { User } from './user.entity.js';
export var MatchStatus;
(function (MatchStatus) {
    MatchStatus["AutoMatched"] = "auto_matched";
    MatchStatus["PendingReview"] = "pending_review";
    MatchStatus["Linked"] = "linked";
    MatchStatus["NewProduct"] = "new_product";
    MatchStatus["Rejected"] = "rejected";
})(MatchStatus || (MatchStatus = {}));
let MatchCandidate = class MatchCandidate {
    id;
    source;
    rawTitle;
    rawBrand;
    rawGtin;
    rawCategory;
    rawPack;
    storeId;
    store;
    price;
    suggestedVariantId;
    suggestedVariant;
    score;
    method;
    breakdown;
    engine;
    status;
    resultVariantId;
    listingId;
    importedById;
    decidedById;
    decidedAt;
    createdAt;
};
__decorate([
    PrimaryGeneratedColumn(),
    __metadata("design:type", Number)
], MatchCandidate.prototype, "id", void 0);
__decorate([
    Column({ type: 'simple-enum', enum: ['listing_import', 'brand_feed', 'manual'], default: 'listing_import' }),
    __metadata("design:type", String)
], MatchCandidate.prototype, "source", void 0);
__decorate([
    Column({ length: 200 }),
    __metadata("design:type", String)
], MatchCandidate.prototype, "rawTitle", void 0);
__decorate([
    Column({ type: 'varchar', length: 80, nullable: true }),
    __metadata("design:type", Object)
], MatchCandidate.prototype, "rawBrand", void 0);
__decorate([
    Column({ type: 'varchar', length: 14, nullable: true }),
    __metadata("design:type", Object)
], MatchCandidate.prototype, "rawGtin", void 0);
__decorate([
    Column({ type: 'varchar', length: 80, nullable: true }),
    __metadata("design:type", Object)
], MatchCandidate.prototype, "rawCategory", void 0);
__decorate([
    Column({ type: 'varchar', length: 40, nullable: true }),
    __metadata("design:type", Object)
], MatchCandidate.prototype, "rawPack", void 0);
__decorate([
    Column({ type: 'int', nullable: true }),
    __metadata("design:type", Object)
], MatchCandidate.prototype, "storeId", void 0);
__decorate([
    ManyToOne(() => Store, { nullable: true }),
    JoinColumn({ name: 'storeId' }),
    __metadata("design:type", Object)
], MatchCandidate.prototype, "store", void 0);
__decorate([
    Column({ ...moneyColumn, nullable: true }),
    __metadata("design:type", Object)
], MatchCandidate.prototype, "price", void 0);
__decorate([
    Column({ type: 'int', nullable: true }),
    __metadata("design:type", Object)
], MatchCandidate.prototype, "suggestedVariantId", void 0);
__decorate([
    ManyToOne(() => ProductVariant, { nullable: true, onDelete: 'SET NULL' }),
    JoinColumn({ name: 'suggestedVariantId' }),
    __metadata("design:type", Object)
], MatchCandidate.prototype, "suggestedVariant", void 0);
__decorate([
    Column({ type: 'decimal', precision: 4, scale: 3, nullable: true, transformer: decimalTransformer }),
    __metadata("design:type", Object)
], MatchCandidate.prototype, "score", void 0);
__decorate([
    Column({ type: 'simple-enum', enum: ['gtin', 'text', 'none'] }),
    __metadata("design:type", String)
], MatchCandidate.prototype, "method", void 0);
__decorate([
    Column({ type: 'simple-json', nullable: true }),
    __metadata("design:type", Object)
], MatchCandidate.prototype, "breakdown", void 0);
__decorate([
    Column({ type: 'varchar', length: 10, default: 'rules' }),
    __metadata("design:type", String)
], MatchCandidate.prototype, "engine", void 0);
__decorate([
    Column({ type: 'simple-enum', enum: MatchStatus }),
    __metadata("design:type", String)
], MatchCandidate.prototype, "status", void 0);
__decorate([
    Column({ type: 'int', nullable: true }),
    __metadata("design:type", Object)
], MatchCandidate.prototype, "resultVariantId", void 0);
__decorate([
    Column({ type: 'int', nullable: true }),
    __metadata("design:type", Object)
], MatchCandidate.prototype, "listingId", void 0);
__decorate([
    Column({ type: 'int', nullable: true }),
    __metadata("design:type", Object)
], MatchCandidate.prototype, "importedById", void 0);
__decorate([
    Column({ type: 'int', nullable: true }),
    __metadata("design:type", Object)
], MatchCandidate.prototype, "decidedById", void 0);
__decorate([
    Column({ type: 'datetime', nullable: true }),
    __metadata("design:type", Object)
], MatchCandidate.prototype, "decidedAt", void 0);
__decorate([
    CreateDateColumn(),
    __metadata("design:type", Date)
], MatchCandidate.prototype, "createdAt", void 0);
MatchCandidate = __decorate([
    Entity('match_candidates')
], MatchCandidate);
export { MatchCandidate };
let PriceForecast = class PriceForecast {
    id;
    variantId;
    variant;
    direction;
    currentPrice;
    predictedPrice;
    expectedChangePct;
    mape;
    observations;
    horizonDays;
    model;
    engine;
    points;
    generatedAt;
};
__decorate([
    PrimaryGeneratedColumn(),
    __metadata("design:type", Number)
], PriceForecast.prototype, "id", void 0);
__decorate([
    Index({ unique: true }),
    Column(),
    __metadata("design:type", Number)
], PriceForecast.prototype, "variantId", void 0);
__decorate([
    ManyToOne(() => ProductVariant, { nullable: false, onDelete: 'CASCADE' }),
    JoinColumn({ name: 'variantId' }),
    __metadata("design:type", Object)
], PriceForecast.prototype, "variant", void 0);
__decorate([
    Column({ type: 'simple-enum', enum: ['likely_to_drop', 'stable', 'likely_to_rise'] }),
    __metadata("design:type", String)
], PriceForecast.prototype, "direction", void 0);
__decorate([
    Column(moneyColumn),
    __metadata("design:type", Number)
], PriceForecast.prototype, "currentPrice", void 0);
__decorate([
    Column(moneyColumn),
    __metadata("design:type", Number)
], PriceForecast.prototype, "predictedPrice", void 0);
__decorate([
    Column({ type: 'decimal', precision: 6, scale: 1, transformer: decimalTransformer }),
    __metadata("design:type", Number)
], PriceForecast.prototype, "expectedChangePct", void 0);
__decorate([
    Column({ type: 'decimal', precision: 6, scale: 2, nullable: true, transformer: decimalTransformer }),
    __metadata("design:type", Object)
], PriceForecast.prototype, "mape", void 0);
__decorate([
    Column(),
    __metadata("design:type", Number)
], PriceForecast.prototype, "observations", void 0);
__decorate([
    Column({ default: 14 }),
    __metadata("design:type", Number)
], PriceForecast.prototype, "horizonDays", void 0);
__decorate([
    Column({ length: 30, default: 'holt-linear' }),
    __metadata("design:type", String)
], PriceForecast.prototype, "model", void 0);
__decorate([
    Column({ type: 'varchar', length: 10, default: 'rules' }),
    __metadata("design:type", String)
], PriceForecast.prototype, "engine", void 0);
__decorate([
    Column({ type: 'simple-json' }),
    __metadata("design:type", Array)
], PriceForecast.prototype, "points", void 0);
__decorate([
    Column({ type: 'datetime' }),
    __metadata("design:type", Date)
], PriceForecast.prototype, "generatedAt", void 0);
PriceForecast = __decorate([
    Entity('price_forecasts')
], PriceForecast);
export { PriceForecast };
let ModerationAction = class ModerationAction {
    id;
    moderatorId;
    moderator;
    caseKind;
    caseId;
    decision;
    reason;
    subjectUserId;
    targetLabel;
    trustDelta;
    appealable;
    createdAt;
};
__decorate([
    PrimaryGeneratedColumn(),
    __metadata("design:type", Number)
], ModerationAction.prototype, "id", void 0);
__decorate([
    Column(),
    __metadata("design:type", Number)
], ModerationAction.prototype, "moderatorId", void 0);
__decorate([
    ManyToOne(() => User, { nullable: false }),
    JoinColumn({ name: 'moderatorId' }),
    __metadata("design:type", Object)
], ModerationAction.prototype, "moderator", void 0);
__decorate([
    Column({ type: 'varchar', length: 20 }),
    __metadata("design:type", String)
], ModerationAction.prototype, "caseKind", void 0);
__decorate([
    Column(),
    __metadata("design:type", Number)
], ModerationAction.prototype, "caseId", void 0);
__decorate([
    Column({ length: 20 }),
    __metadata("design:type", String)
], ModerationAction.prototype, "decision", void 0);
__decorate([
    Column({ type: 'text' }),
    __metadata("design:type", String)
], ModerationAction.prototype, "reason", void 0);
__decorate([
    Column({ type: 'int', nullable: true }),
    __metadata("design:type", Object)
], ModerationAction.prototype, "subjectUserId", void 0);
__decorate([
    Column({ length: 160 }),
    __metadata("design:type", String)
], ModerationAction.prototype, "targetLabel", void 0);
__decorate([
    Column({ type: 'decimal', precision: 4, scale: 2, nullable: true, transformer: decimalTransformer }),
    __metadata("design:type", Object)
], ModerationAction.prototype, "trustDelta", void 0);
__decorate([
    Column({ default: false }),
    __metadata("design:type", Boolean)
], ModerationAction.prototype, "appealable", void 0);
__decorate([
    CreateDateColumn(),
    __metadata("design:type", Date)
], ModerationAction.prototype, "createdAt", void 0);
ModerationAction = __decorate([
    Entity('moderation_actions'),
    Index(['subjectUserId'])
], ModerationAction);
export { ModerationAction };
export var AppealStatus;
(function (AppealStatus) {
    AppealStatus["Open"] = "Open";
    AppealStatus["Upheld"] = "Upheld";
    AppealStatus["Overturned"] = "Overturned";
})(AppealStatus || (AppealStatus = {}));
let Appeal = class Appeal {
    id;
    actionId;
    action;
    appellantId;
    appellant;
    reason;
    status;
    decidedById;
    decisionReason;
    decidedAt;
    createdAt;
};
__decorate([
    PrimaryGeneratedColumn(),
    __metadata("design:type", Number)
], Appeal.prototype, "id", void 0);
__decorate([
    Column(),
    __metadata("design:type", Number)
], Appeal.prototype, "actionId", void 0);
__decorate([
    ManyToOne(() => ModerationAction, { nullable: false }),
    JoinColumn({ name: 'actionId' }),
    __metadata("design:type", Object)
], Appeal.prototype, "action", void 0);
__decorate([
    Column(),
    __metadata("design:type", Number)
], Appeal.prototype, "appellantId", void 0);
__decorate([
    ManyToOne(() => User, { nullable: false }),
    JoinColumn({ name: 'appellantId' }),
    __metadata("design:type", Object)
], Appeal.prototype, "appellant", void 0);
__decorate([
    Column({ type: 'text' }),
    __metadata("design:type", String)
], Appeal.prototype, "reason", void 0);
__decorate([
    Column({ type: 'simple-enum', enum: AppealStatus, default: AppealStatus.Open }),
    __metadata("design:type", String)
], Appeal.prototype, "status", void 0);
__decorate([
    Column({ type: 'int', nullable: true }),
    __metadata("design:type", Object)
], Appeal.prototype, "decidedById", void 0);
__decorate([
    Column({ type: 'text', nullable: true }),
    __metadata("design:type", Object)
], Appeal.prototype, "decisionReason", void 0);
__decorate([
    Column({ type: 'datetime', nullable: true }),
    __metadata("design:type", Object)
], Appeal.prototype, "decidedAt", void 0);
__decorate([
    CreateDateColumn(),
    __metadata("design:type", Date)
], Appeal.prototype, "createdAt", void 0);
Appeal = __decorate([
    Entity('appeals'),
    Unique(['actionId'])
], Appeal);
export { Appeal };
let DataRequest = class DataRequest {
    id;
    userId;
    type;
    status;
    details;
    createdAt;
};
__decorate([
    PrimaryGeneratedColumn(),
    __metadata("design:type", Number)
], DataRequest.prototype, "id", void 0);
__decorate([
    Column(),
    __metadata("design:type", Number)
], DataRequest.prototype, "userId", void 0);
__decorate([
    Column({ type: 'simple-enum', enum: ['export', 'delete'] }),
    __metadata("design:type", String)
], DataRequest.prototype, "type", void 0);
__decorate([
    Column({ type: 'simple-enum', enum: ['completed', 'failed'], default: 'completed' }),
    __metadata("design:type", String)
], DataRequest.prototype, "status", void 0);
__decorate([
    Column({ type: 'simple-json', nullable: true }),
    __metadata("design:type", Object)
], DataRequest.prototype, "details", void 0);
__decorate([
    CreateDateColumn(),
    __metadata("design:type", Date)
], DataRequest.prototype, "createdAt", void 0);
DataRequest = __decorate([
    Entity('data_requests')
], DataRequest);
export { DataRequest };
let AuditLog = class AuditLog {
    id;
    action;
    entityType;
    entityId;
    actorId;
    actorRole;
    summary;
    details;
    createdAt;
    previousHash;
    hash;
    preventUpdate() {
        throw new Error('Audit log entries cannot be changed.');
    }
    preventRemove() {
        throw new Error('Audit log entries cannot be deleted.');
    }
};
__decorate([
    PrimaryGeneratedColumn(),
    __metadata("design:type", Number)
], AuditLog.prototype, "id", void 0);
__decorate([
    Column({ length: 60 }),
    __metadata("design:type", String)
], AuditLog.prototype, "action", void 0);
__decorate([
    Column({ length: 40 }),
    __metadata("design:type", String)
], AuditLog.prototype, "entityType", void 0);
__decorate([
    Column({ type: 'varchar', length: 40, nullable: true }),
    __metadata("design:type", Object)
], AuditLog.prototype, "entityId", void 0);
__decorate([
    Column({ type: 'int', nullable: true }),
    __metadata("design:type", Object)
], AuditLog.prototype, "actorId", void 0);
__decorate([
    Column({ type: 'varchar', length: 20, nullable: true }),
    __metadata("design:type", Object)
], AuditLog.prototype, "actorRole", void 0);
__decorate([
    Column({ length: 300 }),
    __metadata("design:type", String)
], AuditLog.prototype, "summary", void 0);
__decorate([
    Column({ type: 'text', nullable: true }),
    __metadata("design:type", Object)
], AuditLog.prototype, "details", void 0);
__decorate([
    Index(),
    Column({ type: 'datetime' }),
    __metadata("design:type", Date)
], AuditLog.prototype, "createdAt", void 0);
__decorate([
    Column({ length: 64 }),
    __metadata("design:type", String)
], AuditLog.prototype, "previousHash", void 0);
__decorate([
    Index({ unique: true }),
    Column({ length: 64 }),
    __metadata("design:type", String)
], AuditLog.prototype, "hash", void 0);
__decorate([
    BeforeUpdate(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AuditLog.prototype, "preventUpdate", null);
__decorate([
    BeforeRemove(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AuditLog.prototype, "preventRemove", null);
AuditLog = __decorate([
    Entity('audit_logs'),
    Index(['entityType', 'entityId']),
    Index(['actorId'])
], AuditLog);
export { AuditLog };
//# sourceMappingURL=governance.entities.js.map