var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, Unique, } from 'typeorm';
import { Listing } from './catalog.entities.js';
import { decimalTransformer, moneyColumn } from './column-transformers.js';
import { User } from './user.entity.js';
export var SubmissionStatus;
(function (SubmissionStatus) {
    SubmissionStatus["Pending"] = "Pending";
    SubmissionStatus["UnderReview"] = "UnderReview";
    SubmissionStatus["Verified"] = "Verified";
    SubmissionStatus["Rejected"] = "Rejected";
})(SubmissionStatus || (SubmissionStatus = {}));
export var VoteDecision;
(function (VoteDecision) {
    VoteDecision["Confirm"] = "confirm";
    VoteDecision["Dispute"] = "dispute";
})(VoteDecision || (VoteDecision = {}));
let PriceSubmission = class PriceSubmission {
    id;
    userId;
    user;
    listingId;
    listing;
    price;
    observedAt;
    status;
    note;
    referenceMedian;
    deviation;
    flagReason;
    confirmScore;
    disputeCount;
    decidedAt;
    createdAt;
    evidence;
    votes;
};
__decorate([
    PrimaryGeneratedColumn(),
    __metadata("design:type", Number)
], PriceSubmission.prototype, "id", void 0);
__decorate([
    Column(),
    __metadata("design:type", Number)
], PriceSubmission.prototype, "userId", void 0);
__decorate([
    ManyToOne(() => User, { nullable: false }),
    JoinColumn({ name: 'userId' }),
    __metadata("design:type", Object)
], PriceSubmission.prototype, "user", void 0);
__decorate([
    Column(),
    __metadata("design:type", Number)
], PriceSubmission.prototype, "listingId", void 0);
__decorate([
    ManyToOne(() => Listing, { nullable: false }),
    JoinColumn({ name: 'listingId' }),
    __metadata("design:type", Object)
], PriceSubmission.prototype, "listing", void 0);
__decorate([
    Column(moneyColumn),
    __metadata("design:type", Number)
], PriceSubmission.prototype, "price", void 0);
__decorate([
    Column({ type: 'datetime' }),
    __metadata("design:type", Date)
], PriceSubmission.prototype, "observedAt", void 0);
__decorate([
    Column({ type: 'simple-enum', enum: SubmissionStatus, default: SubmissionStatus.Pending }),
    __metadata("design:type", String)
], PriceSubmission.prototype, "status", void 0);
__decorate([
    Column({ type: 'varchar', length: 500, nullable: true }),
    __metadata("design:type", Object)
], PriceSubmission.prototype, "note", void 0);
__decorate([
    Column({ ...moneyColumn, nullable: true }),
    __metadata("design:type", Object)
], PriceSubmission.prototype, "referenceMedian", void 0);
__decorate([
    Column({ type: 'decimal', precision: 8, scale: 4, nullable: true, transformer: decimalTransformer }),
    __metadata("design:type", Object)
], PriceSubmission.prototype, "deviation", void 0);
__decorate([
    Column({ type: 'varchar', length: 255, nullable: true }),
    __metadata("design:type", Object)
], PriceSubmission.prototype, "flagReason", void 0);
__decorate([
    Column({ type: 'decimal', precision: 6, scale: 2, default: 0, transformer: decimalTransformer }),
    __metadata("design:type", Number)
], PriceSubmission.prototype, "confirmScore", void 0);
__decorate([
    Column({ default: 0 }),
    __metadata("design:type", Number)
], PriceSubmission.prototype, "disputeCount", void 0);
__decorate([
    Column({ type: 'datetime', nullable: true }),
    __metadata("design:type", Object)
], PriceSubmission.prototype, "decidedAt", void 0);
__decorate([
    CreateDateColumn(),
    __metadata("design:type", Date)
], PriceSubmission.prototype, "createdAt", void 0);
__decorate([
    OneToMany(() => Evidence, (evidence) => evidence.submission),
    __metadata("design:type", Object)
], PriceSubmission.prototype, "evidence", void 0);
__decorate([
    OneToMany(() => VerificationVote, (vote) => vote.submission),
    __metadata("design:type", Object)
], PriceSubmission.prototype, "votes", void 0);
PriceSubmission = __decorate([
    Entity('price_submissions'),
    Index(['userId', 'listingId', 'observedAt'])
], PriceSubmission);
export { PriceSubmission };
let Evidence = class Evidence {
    id;
    submissionId;
    submission;
    kind;
    originalName;
    storedName;
    mimeType;
    sizeBytes;
    createdAt;
};
__decorate([
    PrimaryGeneratedColumn(),
    __metadata("design:type", Number)
], Evidence.prototype, "id", void 0);
__decorate([
    Column(),
    __metadata("design:type", Number)
], Evidence.prototype, "submissionId", void 0);
__decorate([
    ManyToOne(() => PriceSubmission, (submission) => submission.evidence, { nullable: false, onDelete: 'CASCADE' }),
    JoinColumn({ name: 'submissionId' }),
    __metadata("design:type", Object)
], Evidence.prototype, "submission", void 0);
__decorate([
    Column({ type: 'simple-enum', enum: ['photo', 'receipt'] }),
    __metadata("design:type", String)
], Evidence.prototype, "kind", void 0);
__decorate([
    Column({ length: 255 }),
    __metadata("design:type", String)
], Evidence.prototype, "originalName", void 0);
__decorate([
    Column({ length: 80 }),
    __metadata("design:type", String)
], Evidence.prototype, "storedName", void 0);
__decorate([
    Column({ length: 60 }),
    __metadata("design:type", String)
], Evidence.prototype, "mimeType", void 0);
__decorate([
    Column(),
    __metadata("design:type", Number)
], Evidence.prototype, "sizeBytes", void 0);
__decorate([
    CreateDateColumn(),
    __metadata("design:type", Date)
], Evidence.prototype, "createdAt", void 0);
Evidence = __decorate([
    Entity('evidence')
], Evidence);
export { Evidence };
let VerificationVote = class VerificationVote {
    id;
    submissionId;
    submission;
    voterId;
    voter;
    decision;
    weight;
    createdAt;
};
__decorate([
    PrimaryGeneratedColumn(),
    __metadata("design:type", Number)
], VerificationVote.prototype, "id", void 0);
__decorate([
    Column(),
    __metadata("design:type", Number)
], VerificationVote.prototype, "submissionId", void 0);
__decorate([
    ManyToOne(() => PriceSubmission, (submission) => submission.votes, { nullable: false, onDelete: 'CASCADE' }),
    JoinColumn({ name: 'submissionId' }),
    __metadata("design:type", Object)
], VerificationVote.prototype, "submission", void 0);
__decorate([
    Column(),
    __metadata("design:type", Number)
], VerificationVote.prototype, "voterId", void 0);
__decorate([
    ManyToOne(() => User, { nullable: false }),
    JoinColumn({ name: 'voterId' }),
    __metadata("design:type", Object)
], VerificationVote.prototype, "voter", void 0);
__decorate([
    Column({ type: 'simple-enum', enum: VoteDecision }),
    __metadata("design:type", String)
], VerificationVote.prototype, "decision", void 0);
__decorate([
    Column({ type: 'decimal', precision: 4, scale: 2, transformer: decimalTransformer }),
    __metadata("design:type", Number)
], VerificationVote.prototype, "weight", void 0);
__decorate([
    CreateDateColumn(),
    __metadata("design:type", Date)
], VerificationVote.prototype, "createdAt", void 0);
VerificationVote = __decorate([
    Entity('verification_votes'),
    Unique(['submissionId', 'voterId'])
], VerificationVote);
export { VerificationVote };
let TrustScoreEvent = class TrustScoreEvent {
    id;
    userId;
    user;
    delta;
    scoreAfter;
    reason;
    submissionId;
    createdAt;
};
__decorate([
    PrimaryGeneratedColumn(),
    __metadata("design:type", Number)
], TrustScoreEvent.prototype, "id", void 0);
__decorate([
    Column(),
    __metadata("design:type", Number)
], TrustScoreEvent.prototype, "userId", void 0);
__decorate([
    ManyToOne(() => User, { nullable: false }),
    JoinColumn({ name: 'userId' }),
    __metadata("design:type", Object)
], TrustScoreEvent.prototype, "user", void 0);
__decorate([
    Column({ type: 'decimal', precision: 4, scale: 2, transformer: decimalTransformer }),
    __metadata("design:type", Number)
], TrustScoreEvent.prototype, "delta", void 0);
__decorate([
    Column({ type: 'decimal', precision: 4, scale: 2, transformer: decimalTransformer }),
    __metadata("design:type", Number)
], TrustScoreEvent.prototype, "scoreAfter", void 0);
__decorate([
    Column({ length: 160 }),
    __metadata("design:type", String)
], TrustScoreEvent.prototype, "reason", void 0);
__decorate([
    Column({ type: 'int', nullable: true }),
    __metadata("design:type", Object)
], TrustScoreEvent.prototype, "submissionId", void 0);
__decorate([
    CreateDateColumn(),
    __metadata("design:type", Date)
], TrustScoreEvent.prototype, "createdAt", void 0);
TrustScoreEvent = __decorate([
    Entity('trust_score_events')
], TrustScoreEvent);
export { TrustScoreEvent };
export var FlagStatus;
(function (FlagStatus) {
    FlagStatus["Open"] = "Open";
    FlagStatus["Resolved"] = "Resolved";
})(FlagStatus || (FlagStatus = {}));
export var FlagKind;
(function (FlagKind) {
    FlagKind["PriceOutlier"] = "price_outlier";
    FlagKind["Dispute"] = "dispute";
    FlagKind["Anomaly"] = "anomaly";
    FlagKind["Burst"] = "burst";
    FlagKind["Collusion"] = "collusion";
    FlagKind["Match"] = "match";
})(FlagKind || (FlagKind = {}));
let ModerationFlag = class ModerationFlag {
    id;
    kind;
    severity;
    submissionId;
    submission;
    subjectUserId;
    relatedUserId;
    matchCandidateId;
    details;
    reason;
    status;
    resolution;
    resolvedById;
    resolutionNote;
    resolvedAt;
    createdAt;
};
__decorate([
    PrimaryGeneratedColumn(),
    __metadata("design:type", Number)
], ModerationFlag.prototype, "id", void 0);
__decorate([
    Column({ type: 'simple-enum', enum: FlagKind, default: FlagKind.PriceOutlier }),
    __metadata("design:type", String)
], ModerationFlag.prototype, "kind", void 0);
__decorate([
    Column({ default: 2 }),
    __metadata("design:type", Number)
], ModerationFlag.prototype, "severity", void 0);
__decorate([
    Column({ type: 'int', nullable: true }),
    __metadata("design:type", Object)
], ModerationFlag.prototype, "submissionId", void 0);
__decorate([
    ManyToOne(() => PriceSubmission, { nullable: true, onDelete: 'CASCADE' }),
    JoinColumn({ name: 'submissionId' }),
    __metadata("design:type", Object)
], ModerationFlag.prototype, "submission", void 0);
__decorate([
    Column({ type: 'int', nullable: true }),
    __metadata("design:type", Object)
], ModerationFlag.prototype, "subjectUserId", void 0);
__decorate([
    Column({ type: 'int', nullable: true }),
    __metadata("design:type", Object)
], ModerationFlag.prototype, "relatedUserId", void 0);
__decorate([
    Column({ type: 'int', nullable: true }),
    __metadata("design:type", Object)
], ModerationFlag.prototype, "matchCandidateId", void 0);
__decorate([
    Column({ type: 'simple-json', nullable: true }),
    __metadata("design:type", Object)
], ModerationFlag.prototype, "details", void 0);
__decorate([
    Column({ length: 255 }),
    __metadata("design:type", String)
], ModerationFlag.prototype, "reason", void 0);
__decorate([
    Column({ type: 'simple-enum', enum: FlagStatus, default: FlagStatus.Open }),
    __metadata("design:type", String)
], ModerationFlag.prototype, "status", void 0);
__decorate([
    Column({ type: 'simple-enum', enum: ['approved', 'rejected'], nullable: true }),
    __metadata("design:type", Object)
], ModerationFlag.prototype, "resolution", void 0);
__decorate([
    Column({ type: 'int', nullable: true }),
    __metadata("design:type", Object)
], ModerationFlag.prototype, "resolvedById", void 0);
__decorate([
    Column({ type: 'varchar', length: 500, nullable: true }),
    __metadata("design:type", Object)
], ModerationFlag.prototype, "resolutionNote", void 0);
__decorate([
    Column({ type: 'datetime', nullable: true }),
    __metadata("design:type", Object)
], ModerationFlag.prototype, "resolvedAt", void 0);
__decorate([
    CreateDateColumn(),
    __metadata("design:type", Date)
], ModerationFlag.prototype, "createdAt", void 0);
ModerationFlag = __decorate([
    Entity('moderation_flags')
], ModerationFlag);
export { ModerationFlag };
//# sourceMappingURL=community.entities.js.map