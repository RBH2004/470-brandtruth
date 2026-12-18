var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Listing } from './catalog.entities.js';
import { moneyColumn } from './column-transformers.js';
let Promotion = class Promotion {
    id;
    listingId;
    listing;
    title;
    claimedOriginalPrice;
    promoPrice;
    startsAt;
    endsAt;
    brandId;
    precheckVerdict;
    warningAcknowledged;
    createdById;
    createdAt;
};
__decorate([
    PrimaryGeneratedColumn(),
    __metadata("design:type", Number)
], Promotion.prototype, "id", void 0);
__decorate([
    Column(),
    __metadata("design:type", Number)
], Promotion.prototype, "listingId", void 0);
__decorate([
    ManyToOne(() => Listing, { nullable: false, onDelete: 'CASCADE' }),
    JoinColumn({ name: 'listingId' }),
    __metadata("design:type", Object)
], Promotion.prototype, "listing", void 0);
__decorate([
    Column({ length: 120 }),
    __metadata("design:type", String)
], Promotion.prototype, "title", void 0);
__decorate([
    Column(moneyColumn),
    __metadata("design:type", Number)
], Promotion.prototype, "claimedOriginalPrice", void 0);
__decorate([
    Column(moneyColumn),
    __metadata("design:type", Number)
], Promotion.prototype, "promoPrice", void 0);
__decorate([
    Column({ type: 'datetime' }),
    __metadata("design:type", Date)
], Promotion.prototype, "startsAt", void 0);
__decorate([
    Column({ type: 'datetime' }),
    __metadata("design:type", Date)
], Promotion.prototype, "endsAt", void 0);
__decorate([
    Column({ type: 'int', nullable: true }),
    __metadata("design:type", Object)
], Promotion.prototype, "brandId", void 0);
__decorate([
    Column({ type: 'varchar', length: 20, nullable: true }),
    __metadata("design:type", Object)
], Promotion.prototype, "precheckVerdict", void 0);
__decorate([
    Column({ default: false }),
    __metadata("design:type", Boolean)
], Promotion.prototype, "warningAcknowledged", void 0);
__decorate([
    Column({ type: 'int', nullable: true }),
    __metadata("design:type", Object)
], Promotion.prototype, "createdById", void 0);
__decorate([
    CreateDateColumn(),
    __metadata("design:type", Date)
], Promotion.prototype, "createdAt", void 0);
Promotion = __decorate([
    Entity('promotions'),
    Index(['startsAt', 'endsAt'])
], Promotion);
export { Promotion };
//# sourceMappingURL=promotion.entity.js.map