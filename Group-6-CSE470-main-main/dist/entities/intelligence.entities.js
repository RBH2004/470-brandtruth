var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn, Unique, UpdateDateColumn } from 'typeorm';
import { Listing, Product, ProductVariant } from './catalog.entities.js';
import { moneyColumn } from './column-transformers.js';
let PriceFeedUpload = class PriceFeedUpload {
    id;
    brandId;
    uploadedById;
    fileName;
    totalRows;
    importedRows;
    updatedRows;
    rejectedRows;
    report;
    createdAt;
};
__decorate([
    PrimaryGeneratedColumn(),
    __metadata("design:type", Number)
], PriceFeedUpload.prototype, "id", void 0);
__decorate([
    Column(),
    __metadata("design:type", Number)
], PriceFeedUpload.prototype, "brandId", void 0);
__decorate([
    Column(),
    __metadata("design:type", Number)
], PriceFeedUpload.prototype, "uploadedById", void 0);
__decorate([
    Column({ length: 120 }),
    __metadata("design:type", String)
], PriceFeedUpload.prototype, "fileName", void 0);
__decorate([
    Column({ type: 'int' }),
    __metadata("design:type", Number)
], PriceFeedUpload.prototype, "totalRows", void 0);
__decorate([
    Column({ type: 'int' }),
    __metadata("design:type", Number)
], PriceFeedUpload.prototype, "importedRows", void 0);
__decorate([
    Column({ type: 'int' }),
    __metadata("design:type", Number)
], PriceFeedUpload.prototype, "updatedRows", void 0);
__decorate([
    Column({ type: 'int' }),
    __metadata("design:type", Number)
], PriceFeedUpload.prototype, "rejectedRows", void 0);
__decorate([
    Column({ type: 'simple-json' }),
    __metadata("design:type", Array)
], PriceFeedUpload.prototype, "report", void 0);
__decorate([
    CreateDateColumn(),
    __metadata("design:type", Date)
], PriceFeedUpload.prototype, "createdAt", void 0);
PriceFeedUpload = __decorate([
    Entity('price_feed_uploads')
], PriceFeedUpload);
export { PriceFeedUpload };
let OfficialPrice = class OfficialPrice {
    id;
    brandId;
    listingId;
    listing;
    price;
    uploadId;
    updatedAt;
};
__decorate([
    PrimaryGeneratedColumn(),
    __metadata("design:type", Number)
], OfficialPrice.prototype, "id", void 0);
__decorate([
    Column(),
    __metadata("design:type", Number)
], OfficialPrice.prototype, "brandId", void 0);
__decorate([
    Index({ unique: true }),
    Column(),
    __metadata("design:type", Number)
], OfficialPrice.prototype, "listingId", void 0);
__decorate([
    ManyToOne(() => Listing, { nullable: false, onDelete: 'CASCADE' }),
    JoinColumn({ name: 'listingId' }),
    __metadata("design:type", Object)
], OfficialPrice.prototype, "listing", void 0);
__decorate([
    Column(moneyColumn),
    __metadata("design:type", Number)
], OfficialPrice.prototype, "price", void 0);
__decorate([
    Column(),
    __metadata("design:type", Number)
], OfficialPrice.prototype, "uploadId", void 0);
__decorate([
    UpdateDateColumn(),
    __metadata("design:type", Date)
], OfficialPrice.prototype, "updatedAt", void 0);
OfficialPrice = __decorate([
    Entity('official_prices')
], OfficialPrice);
export { OfficialPrice };
let CompetitorTrack = class CompetitorTrack {
    id;
    brandId;
    ownProductId;
    ownProduct;
    competitorProductId;
    competitorProduct;
    source;
    createdAt;
};
__decorate([
    PrimaryGeneratedColumn(),
    __metadata("design:type", Number)
], CompetitorTrack.prototype, "id", void 0);
__decorate([
    Column(),
    __metadata("design:type", Number)
], CompetitorTrack.prototype, "brandId", void 0);
__decorate([
    Column(),
    __metadata("design:type", Number)
], CompetitorTrack.prototype, "ownProductId", void 0);
__decorate([
    ManyToOne(() => Product, { nullable: false, onDelete: 'CASCADE' }),
    JoinColumn({ name: 'ownProductId' }),
    __metadata("design:type", Object)
], CompetitorTrack.prototype, "ownProduct", void 0);
__decorate([
    Column(),
    __metadata("design:type", Number)
], CompetitorTrack.prototype, "competitorProductId", void 0);
__decorate([
    ManyToOne(() => Product, { nullable: false, onDelete: 'CASCADE' }),
    JoinColumn({ name: 'competitorProductId' }),
    __metadata("design:type", Object)
], CompetitorTrack.prototype, "competitorProduct", void 0);
__decorate([
    Column({ type: 'varchar', length: 10, default: 'manual' }),
    __metadata("design:type", String)
], CompetitorTrack.prototype, "source", void 0);
__decorate([
    CreateDateColumn(),
    __metadata("design:type", Date)
], CompetitorTrack.prototype, "createdAt", void 0);
CompetitorTrack = __decorate([
    Entity('competitor_tracks'),
    Unique(['brandId', 'ownProductId', 'competitorProductId'])
], CompetitorTrack);
export { CompetitorTrack };
let MapRule = class MapRule {
    id;
    brandId;
    variantId;
    variant;
    minAdvertisedPrice;
    msrp;
    active;
    createdAt;
    updatedAt;
};
__decorate([
    PrimaryGeneratedColumn(),
    __metadata("design:type", Number)
], MapRule.prototype, "id", void 0);
__decorate([
    Column(),
    __metadata("design:type", Number)
], MapRule.prototype, "brandId", void 0);
__decorate([
    Index({ unique: true }),
    Column(),
    __metadata("design:type", Number)
], MapRule.prototype, "variantId", void 0);
__decorate([
    ManyToOne(() => ProductVariant, { nullable: false, onDelete: 'CASCADE' }),
    JoinColumn({ name: 'variantId' }),
    __metadata("design:type", Object)
], MapRule.prototype, "variant", void 0);
__decorate([
    Column({ ...moneyColumn, nullable: true }),
    __metadata("design:type", Object)
], MapRule.prototype, "minAdvertisedPrice", void 0);
__decorate([
    Column({ ...moneyColumn, nullable: true }),
    __metadata("design:type", Object)
], MapRule.prototype, "msrp", void 0);
__decorate([
    Column({ default: true }),
    __metadata("design:type", Boolean)
], MapRule.prototype, "active", void 0);
__decorate([
    CreateDateColumn(),
    __metadata("design:type", Date)
], MapRule.prototype, "createdAt", void 0);
__decorate([
    UpdateDateColumn(),
    __metadata("design:type", Date)
], MapRule.prototype, "updatedAt", void 0);
MapRule = __decorate([
    Entity('map_rules')
], MapRule);
export { MapRule };
export var ViolationStatus;
(function (ViolationStatus) {
    ViolationStatus["New"] = "New";
    ViolationStatus["Acknowledged"] = "Acknowledged";
    ViolationStatus["Resolved"] = "Resolved";
})(ViolationStatus || (ViolationStatus = {}));
let MapViolation = class MapViolation {
    id;
    brandId;
    ruleId;
    rule;
    listingId;
    listing;
    kind;
    observedPrice;
    threshold;
    status;
    firstSeenAt;
    lastSeenAt;
    stillBreaking;
    note;
    acknowledgedAt;
    resolvedAt;
};
__decorate([
    PrimaryGeneratedColumn(),
    __metadata("design:type", Number)
], MapViolation.prototype, "id", void 0);
__decorate([
    Column(),
    __metadata("design:type", Number)
], MapViolation.prototype, "brandId", void 0);
__decorate([
    Column(),
    __metadata("design:type", Number)
], MapViolation.prototype, "ruleId", void 0);
__decorate([
    ManyToOne(() => MapRule, { nullable: false, onDelete: 'CASCADE' }),
    JoinColumn({ name: 'ruleId' }),
    __metadata("design:type", Object)
], MapViolation.prototype, "rule", void 0);
__decorate([
    Column(),
    __metadata("design:type", Number)
], MapViolation.prototype, "listingId", void 0);
__decorate([
    ManyToOne(() => Listing, { nullable: false, onDelete: 'CASCADE' }),
    JoinColumn({ name: 'listingId' }),
    __metadata("design:type", Object)
], MapViolation.prototype, "listing", void 0);
__decorate([
    Column({ type: 'simple-enum', enum: ['below_map', 'above_msrp'] }),
    __metadata("design:type", String)
], MapViolation.prototype, "kind", void 0);
__decorate([
    Column(moneyColumn),
    __metadata("design:type", Number)
], MapViolation.prototype, "observedPrice", void 0);
__decorate([
    Column(moneyColumn),
    __metadata("design:type", Number)
], MapViolation.prototype, "threshold", void 0);
__decorate([
    Column({ type: 'simple-enum', enum: ViolationStatus, default: ViolationStatus.New }),
    __metadata("design:type", String)
], MapViolation.prototype, "status", void 0);
__decorate([
    Column({ type: 'datetime' }),
    __metadata("design:type", Date)
], MapViolation.prototype, "firstSeenAt", void 0);
__decorate([
    Column({ type: 'datetime' }),
    __metadata("design:type", Date)
], MapViolation.prototype, "lastSeenAt", void 0);
__decorate([
    Column({ default: true }),
    __metadata("design:type", Boolean)
], MapViolation.prototype, "stillBreaking", void 0);
__decorate([
    Column({ type: 'varchar', length: 300, nullable: true }),
    __metadata("design:type", Object)
], MapViolation.prototype, "note", void 0);
__decorate([
    Column({ type: 'datetime', nullable: true }),
    __metadata("design:type", Object)
], MapViolation.prototype, "acknowledgedAt", void 0);
__decorate([
    Column({ type: 'datetime', nullable: true }),
    __metadata("design:type", Object)
], MapViolation.prototype, "resolvedAt", void 0);
MapViolation = __decorate([
    Entity('map_violations'),
    Index(['ruleId', 'listingId', 'kind', 'status'])
], MapViolation);
export { MapViolation };
let DemandEvent = class DemandEvent {
    id;
    type;
    productId;
    categoryId;
    regionId;
    query;
    actorKey;
    createdAt;
};
__decorate([
    PrimaryGeneratedColumn(),
    __metadata("design:type", Number)
], DemandEvent.prototype, "id", void 0);
__decorate([
    Column({ type: 'simple-enum', enum: ['search', 'product_view', 'watchlist_add', 'alert_trigger'] }),
    __metadata("design:type", String)
], DemandEvent.prototype, "type", void 0);
__decorate([
    Column({ type: 'int', nullable: true }),
    __metadata("design:type", Object)
], DemandEvent.prototype, "productId", void 0);
__decorate([
    Column({ type: 'int', nullable: true }),
    __metadata("design:type", Object)
], DemandEvent.prototype, "categoryId", void 0);
__decorate([
    Column({ type: 'int', nullable: true }),
    __metadata("design:type", Object)
], DemandEvent.prototype, "regionId", void 0);
__decorate([
    Column({ type: 'varchar', length: 120, nullable: true }),
    __metadata("design:type", Object)
], DemandEvent.prototype, "query", void 0);
__decorate([
    Column({ length: 64 }),
    __metadata("design:type", String)
], DemandEvent.prototype, "actorKey", void 0);
__decorate([
    Column({ type: 'datetime' }),
    __metadata("design:type", Date)
], DemandEvent.prototype, "createdAt", void 0);
DemandEvent = __decorate([
    Entity('demand_events'),
    Index(['type', 'createdAt']),
    Index(['productId', 'createdAt'])
], DemandEvent);
export { DemandEvent };
let OrderUpload = class OrderUpload {
    id;
    brandId;
    uploadedById;
    fileName;
    acceptedRows;
    rejectedRows;
    report;
    createdAt;
};
__decorate([
    PrimaryGeneratedColumn(),
    __metadata("design:type", Number)
], OrderUpload.prototype, "id", void 0);
__decorate([
    Column(),
    __metadata("design:type", Number)
], OrderUpload.prototype, "brandId", void 0);
__decorate([
    Column(),
    __metadata("design:type", Number)
], OrderUpload.prototype, "uploadedById", void 0);
__decorate([
    Column({ length: 120 }),
    __metadata("design:type", String)
], OrderUpload.prototype, "fileName", void 0);
__decorate([
    Column({ type: 'int' }),
    __metadata("design:type", Number)
], OrderUpload.prototype, "acceptedRows", void 0);
__decorate([
    Column({ type: 'int' }),
    __metadata("design:type", Number)
], OrderUpload.prototype, "rejectedRows", void 0);
__decorate([
    Column({ type: 'simple-json' }),
    __metadata("design:type", Array)
], OrderUpload.prototype, "report", void 0);
__decorate([
    CreateDateColumn(),
    __metadata("design:type", Date)
], OrderUpload.prototype, "createdAt", void 0);
OrderUpload = __decorate([
    Entity('order_uploads')
], OrderUpload);
export { OrderUpload };
let OrderRecord = class OrderRecord {
    id;
    uploadId;
    upload;
    brandId;
    customerHash;
    productId;
    product;
    orderDate;
    amount;
    quantity;
};
__decorate([
    PrimaryGeneratedColumn(),
    __metadata("design:type", Number)
], OrderRecord.prototype, "id", void 0);
__decorate([
    Column(),
    __metadata("design:type", Number)
], OrderRecord.prototype, "uploadId", void 0);
__decorate([
    ManyToOne(() => OrderUpload, { nullable: false, onDelete: 'CASCADE' }),
    JoinColumn({ name: 'uploadId' }),
    __metadata("design:type", Object)
], OrderRecord.prototype, "upload", void 0);
__decorate([
    Column(),
    __metadata("design:type", Number)
], OrderRecord.prototype, "brandId", void 0);
__decorate([
    Column({ length: 64 }),
    __metadata("design:type", String)
], OrderRecord.prototype, "customerHash", void 0);
__decorate([
    Column(),
    __metadata("design:type", Number)
], OrderRecord.prototype, "productId", void 0);
__decorate([
    ManyToOne(() => Product, { nullable: false, onDelete: 'CASCADE' }),
    JoinColumn({ name: 'productId' }),
    __metadata("design:type", Object)
], OrderRecord.prototype, "product", void 0);
__decorate([
    Column({ type: 'datetime' }),
    __metadata("design:type", Date)
], OrderRecord.prototype, "orderDate", void 0);
__decorate([
    Column(moneyColumn),
    __metadata("design:type", Number)
], OrderRecord.prototype, "amount", void 0);
__decorate([
    Column({ type: 'int', default: 1 }),
    __metadata("design:type", Number)
], OrderRecord.prototype, "quantity", void 0);
OrderRecord = __decorate([
    Entity('order_records'),
    Index(['brandId', 'customerHash'])
], OrderRecord);
export { OrderRecord };
//# sourceMappingURL=intelligence.entities.js.map