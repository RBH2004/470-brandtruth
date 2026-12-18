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
export var ObservationSource;
(function (ObservationSource) {
    ObservationSource["Seed"] = "seed";
    ObservationSource["Community"] = "community";
    ObservationSource["Moderator"] = "moderator";
    ObservationSource["Brand"] = "brand";
    ObservationSource["Import"] = "import";
})(ObservationSource || (ObservationSource = {}));
let PriceObservation = class PriceObservation {
    id;
    listingId;
    listing;
    price;
    observedAt;
    verified;
    source;
    submissionId;
    createdAt;
};
__decorate([
    PrimaryGeneratedColumn(),
    __metadata("design:type", Number)
], PriceObservation.prototype, "id", void 0);
__decorate([
    Column(),
    __metadata("design:type", Number)
], PriceObservation.prototype, "listingId", void 0);
__decorate([
    ManyToOne(() => Listing, { nullable: false, onDelete: 'CASCADE' }),
    JoinColumn({ name: 'listingId' }),
    __metadata("design:type", Object)
], PriceObservation.prototype, "listing", void 0);
__decorate([
    Column(moneyColumn),
    __metadata("design:type", Number)
], PriceObservation.prototype, "price", void 0);
__decorate([
    Column({ type: 'datetime' }),
    __metadata("design:type", Date)
], PriceObservation.prototype, "observedAt", void 0);
__decorate([
    Column({ default: true }),
    __metadata("design:type", Boolean)
], PriceObservation.prototype, "verified", void 0);
__decorate([
    Column({ type: 'simple-enum', enum: ObservationSource, default: ObservationSource.Seed }),
    __metadata("design:type", String)
], PriceObservation.prototype, "source", void 0);
__decorate([
    Column({ type: 'int', nullable: true }),
    __metadata("design:type", Object)
], PriceObservation.prototype, "submissionId", void 0);
__decorate([
    CreateDateColumn(),
    __metadata("design:type", Date)
], PriceObservation.prototype, "createdAt", void 0);
PriceObservation = __decorate([
    Entity('price_observations'),
    Index(['listingId', 'observedAt'])
], PriceObservation);
export { PriceObservation };
//# sourceMappingURL=price-observation.entity.js.map