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
import { Brand } from './catalog.entities.js';
import { moneyColumn } from './column-transformers.js';
import { User } from './user.entity.js';
export var ApplicationStatus;
(function (ApplicationStatus) {
    ApplicationStatus["Submitted"] = "Submitted";
    ApplicationStatus["Approved"] = "Approved";
    ApplicationStatus["Rejected"] = "Rejected";
})(ApplicationStatus || (ApplicationStatus = {}));
let BrandApplication = class BrandApplication {
    id;
    applicantId;
    applicant;
    brandName;
    officialDomain;
    contactEmail;
    tradeLicenceNumber;
    licenceFile;
    licenceMimeType;
    note;
    status;
    rejectionReason;
    brandId;
    reviewedById;
    reviewedAt;
    createdAt;
};
__decorate([
    PrimaryGeneratedColumn(),
    __metadata("design:type", Number)
], BrandApplication.prototype, "id", void 0);
__decorate([
    Column(),
    __metadata("design:type", Number)
], BrandApplication.prototype, "applicantId", void 0);
__decorate([
    ManyToOne(() => User, { nullable: false }),
    JoinColumn({ name: 'applicantId' }),
    __metadata("design:type", Object)
], BrandApplication.prototype, "applicant", void 0);
__decorate([
    Column({ length: 80 }),
    __metadata("design:type", String)
], BrandApplication.prototype, "brandName", void 0);
__decorate([
    Column({ length: 120 }),
    __metadata("design:type", String)
], BrandApplication.prototype, "officialDomain", void 0);
__decorate([
    Column({ length: 120 }),
    __metadata("design:type", String)
], BrandApplication.prototype, "contactEmail", void 0);
__decorate([
    Column({ length: 40 }),
    __metadata("design:type", String)
], BrandApplication.prototype, "tradeLicenceNumber", void 0);
__decorate([
    Column({ type: 'varchar', length: 80, nullable: true }),
    __metadata("design:type", Object)
], BrandApplication.prototype, "licenceFile", void 0);
__decorate([
    Column({ type: 'varchar', length: 40, nullable: true }),
    __metadata("design:type", Object)
], BrandApplication.prototype, "licenceMimeType", void 0);
__decorate([
    Column({ type: 'text', nullable: true }),
    __metadata("design:type", Object)
], BrandApplication.prototype, "note", void 0);
__decorate([
    Column({ type: 'simple-enum', enum: ApplicationStatus, default: ApplicationStatus.Submitted }),
    __metadata("design:type", String)
], BrandApplication.prototype, "status", void 0);
__decorate([
    Column({ type: 'varchar', length: 300, nullable: true }),
    __metadata("design:type", Object)
], BrandApplication.prototype, "rejectionReason", void 0);
__decorate([
    Column({ type: 'int', nullable: true }),
    __metadata("design:type", Object)
], BrandApplication.prototype, "brandId", void 0);
__decorate([
    Column({ type: 'int', nullable: true }),
    __metadata("design:type", Object)
], BrandApplication.prototype, "reviewedById", void 0);
__decorate([
    Column({ type: 'datetime', nullable: true }),
    __metadata("design:type", Object)
], BrandApplication.prototype, "reviewedAt", void 0);
__decorate([
    CreateDateColumn(),
    __metadata("design:type", Date)
], BrandApplication.prototype, "createdAt", void 0);
BrandApplication = __decorate([
    Entity('brand_applications')
], BrandApplication);
export { BrandApplication };
let BrandInvite = class BrandInvite {
    id;
    brandId;
    brand;
    email;
    token;
    invitedById;
    expiresAt;
    acceptedAt;
    acceptedById;
    revokedAt;
    createdAt;
};
__decorate([
    PrimaryGeneratedColumn(),
    __metadata("design:type", Number)
], BrandInvite.prototype, "id", void 0);
__decorate([
    Column(),
    __metadata("design:type", Number)
], BrandInvite.prototype, "brandId", void 0);
__decorate([
    ManyToOne(() => Brand, { nullable: false, onDelete: 'CASCADE' }),
    JoinColumn({ name: 'brandId' }),
    __metadata("design:type", Object)
], BrandInvite.prototype, "brand", void 0);
__decorate([
    Column({ length: 120 }),
    __metadata("design:type", String)
], BrandInvite.prototype, "email", void 0);
__decorate([
    Index({ unique: true }),
    Column({ length: 64 }),
    __metadata("design:type", String)
], BrandInvite.prototype, "token", void 0);
__decorate([
    Column(),
    __metadata("design:type", Number)
], BrandInvite.prototype, "invitedById", void 0);
__decorate([
    Column({ type: 'datetime' }),
    __metadata("design:type", Date)
], BrandInvite.prototype, "expiresAt", void 0);
__decorate([
    Column({ type: 'datetime', nullable: true }),
    __metadata("design:type", Object)
], BrandInvite.prototype, "acceptedAt", void 0);
__decorate([
    Column({ type: 'int', nullable: true }),
    __metadata("design:type", Object)
], BrandInvite.prototype, "acceptedById", void 0);
__decorate([
    Column({ type: 'datetime', nullable: true }),
    __metadata("design:type", Object)
], BrandInvite.prototype, "revokedAt", void 0);
__decorate([
    CreateDateColumn(),
    __metadata("design:type", Date)
], BrandInvite.prototype, "createdAt", void 0);
BrandInvite = __decorate([
    Entity('brand_invites')
], BrandInvite);
export { BrandInvite };
let Plan = class Plan {
    id;
    code;
    name;
    description;
    priceMonthly;
    maxCompetitors;
    maxUploadRows;
    maxUploadBytes;
    monthlyExports;
};
__decorate([
    PrimaryGeneratedColumn(),
    __metadata("design:type", Number)
], Plan.prototype, "id", void 0);
__decorate([
    Index({ unique: true }),
    Column({ length: 20 }),
    __metadata("design:type", String)
], Plan.prototype, "code", void 0);
__decorate([
    Column({ length: 40 }),
    __metadata("design:type", String)
], Plan.prototype, "name", void 0);
__decorate([
    Column({ type: 'varchar', length: 200, default: '' }),
    __metadata("design:type", String)
], Plan.prototype, "description", void 0);
__decorate([
    Column(moneyColumn),
    __metadata("design:type", Number)
], Plan.prototype, "priceMonthly", void 0);
__decorate([
    Column({ type: 'int' }),
    __metadata("design:type", Number)
], Plan.prototype, "maxCompetitors", void 0);
__decorate([
    Column({ type: 'int' }),
    __metadata("design:type", Number)
], Plan.prototype, "maxUploadRows", void 0);
__decorate([
    Column({ type: 'int' }),
    __metadata("design:type", Number)
], Plan.prototype, "maxUploadBytes", void 0);
__decorate([
    Column({ type: 'int' }),
    __metadata("design:type", Number)
], Plan.prototype, "monthlyExports", void 0);
Plan = __decorate([
    Entity('plans')
], Plan);
export { Plan };
let Subscription = class Subscription {
    id;
    brandId;
    brand;
    planId;
    plan;
    startedAt;
    currentPeriodEnd;
};
__decorate([
    PrimaryGeneratedColumn(),
    __metadata("design:type", Number)
], Subscription.prototype, "id", void 0);
__decorate([
    Index({ unique: true }),
    Column(),
    __metadata("design:type", Number)
], Subscription.prototype, "brandId", void 0);
__decorate([
    ManyToOne(() => Brand, { nullable: false, onDelete: 'CASCADE' }),
    JoinColumn({ name: 'brandId' }),
    __metadata("design:type", Object)
], Subscription.prototype, "brand", void 0);
__decorate([
    Column(),
    __metadata("design:type", Number)
], Subscription.prototype, "planId", void 0);
__decorate([
    ManyToOne(() => Plan, { nullable: false }),
    JoinColumn({ name: 'planId' }),
    __metadata("design:type", Object)
], Subscription.prototype, "plan", void 0);
__decorate([
    Column({ type: 'datetime' }),
    __metadata("design:type", Date)
], Subscription.prototype, "startedAt", void 0);
__decorate([
    Column({ type: 'datetime', nullable: true }),
    __metadata("design:type", Object)
], Subscription.prototype, "currentPeriodEnd", void 0);
Subscription = __decorate([
    Entity('subscriptions')
], Subscription);
export { Subscription };
let PaymentAttempt = class PaymentAttempt {
    id;
    brandId;
    userId;
    planCode;
    amount;
    cardLast4;
    status;
    failureReason;
    reference;
    createdAt;
};
__decorate([
    PrimaryGeneratedColumn(),
    __metadata("design:type", Number)
], PaymentAttempt.prototype, "id", void 0);
__decorate([
    Column(),
    __metadata("design:type", Number)
], PaymentAttempt.prototype, "brandId", void 0);
__decorate([
    Column(),
    __metadata("design:type", Number)
], PaymentAttempt.prototype, "userId", void 0);
__decorate([
    Column({ length: 20 }),
    __metadata("design:type", String)
], PaymentAttempt.prototype, "planCode", void 0);
__decorate([
    Column(moneyColumn),
    __metadata("design:type", Number)
], PaymentAttempt.prototype, "amount", void 0);
__decorate([
    Column({ length: 4 }),
    __metadata("design:type", String)
], PaymentAttempt.prototype, "cardLast4", void 0);
__decorate([
    Column({ type: 'simple-enum', enum: ['succeeded', 'failed'] }),
    __metadata("design:type", String)
], PaymentAttempt.prototype, "status", void 0);
__decorate([
    Column({ type: 'varchar', length: 120, nullable: true }),
    __metadata("design:type", Object)
], PaymentAttempt.prototype, "failureReason", void 0);
__decorate([
    Column({ length: 40 }),
    __metadata("design:type", String)
], PaymentAttempt.prototype, "reference", void 0);
__decorate([
    CreateDateColumn(),
    __metadata("design:type", Date)
], PaymentAttempt.prototype, "createdAt", void 0);
PaymentAttempt = __decorate([
    Entity('payment_attempts')
], PaymentAttempt);
export { PaymentAttempt };
let Invoice = class Invoice {
    id;
    number;
    brandId;
    brand;
    paymentId;
    planCode;
    description;
    amount;
    periodStart;
    periodEnd;
    billedTo;
    issuedAt;
};
__decorate([
    PrimaryGeneratedColumn(),
    __metadata("design:type", Number)
], Invoice.prototype, "id", void 0);
__decorate([
    Index({ unique: true }),
    Column({ length: 30 }),
    __metadata("design:type", String)
], Invoice.prototype, "number", void 0);
__decorate([
    Column(),
    __metadata("design:type", Number)
], Invoice.prototype, "brandId", void 0);
__decorate([
    ManyToOne(() => Brand, { nullable: false, onDelete: 'CASCADE' }),
    JoinColumn({ name: 'brandId' }),
    __metadata("design:type", Object)
], Invoice.prototype, "brand", void 0);
__decorate([
    Column(),
    __metadata("design:type", Number)
], Invoice.prototype, "paymentId", void 0);
__decorate([
    Column({ length: 20 }),
    __metadata("design:type", String)
], Invoice.prototype, "planCode", void 0);
__decorate([
    Column({ length: 80 }),
    __metadata("design:type", String)
], Invoice.prototype, "description", void 0);
__decorate([
    Column(moneyColumn),
    __metadata("design:type", Number)
], Invoice.prototype, "amount", void 0);
__decorate([
    Column({ type: 'datetime' }),
    __metadata("design:type", Date)
], Invoice.prototype, "periodStart", void 0);
__decorate([
    Column({ type: 'datetime' }),
    __metadata("design:type", Date)
], Invoice.prototype, "periodEnd", void 0);
__decorate([
    Column({ length: 120 }),
    __metadata("design:type", String)
], Invoice.prototype, "billedTo", void 0);
__decorate([
    CreateDateColumn(),
    __metadata("design:type", Date)
], Invoice.prototype, "issuedAt", void 0);
Invoice = __decorate([
    Entity('invoices')
], Invoice);
export { Invoice };
let ExportRecord = class ExportRecord {
    id;
    brandId;
    userId;
    report;
    createdAt;
};
__decorate([
    PrimaryGeneratedColumn(),
    __metadata("design:type", Number)
], ExportRecord.prototype, "id", void 0);
__decorate([
    Column(),
    __metadata("design:type", Number)
], ExportRecord.prototype, "brandId", void 0);
__decorate([
    Column(),
    __metadata("design:type", Number)
], ExportRecord.prototype, "userId", void 0);
__decorate([
    Column({ length: 40 }),
    __metadata("design:type", String)
], ExportRecord.prototype, "report", void 0);
__decorate([
    CreateDateColumn(),
    __metadata("design:type", Date)
], ExportRecord.prototype, "createdAt", void 0);
ExportRecord = __decorate([
    Entity('export_records'),
    Index(['brandId', 'createdAt'])
], ExportRecord);
export { ExportRecord };
//# sourceMappingURL=brand.entities.js.map