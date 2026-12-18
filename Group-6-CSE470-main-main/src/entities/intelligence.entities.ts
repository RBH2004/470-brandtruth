/**
 * Brand intelligence model (B2–B9).
 *
 *   Brand ─< PriceFeedUpload ─< OfficialPrice >─ Listing   (B2, one row per listing: re-upload updates)
 *   Brand ─< CompetitorTrack >─ Product (own, competitor)   (B3)
 *   Brand ─< MapRule >─ ProductVariant ─< MapViolation >─ Listing   (B4)
 *   DemandEvent >─ Product / Category / Region              (B5, B7, B9 demand signals)
 *   Brand ─< OrderUpload ─< OrderRecord >─ Product           (B6, customer ids stored hashed only)
 */
import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn, Unique, UpdateDateColumn, type Relation } from 'typeorm';
import { Listing, Product, ProductVariant } from './catalog.entities.js';
import { moneyColumn } from './column-transformers.js';

// ---------- B2 ----------

export interface FeedRowReport {
  line: number;
  sku: string;
  status: 'imported' | 'updated' | 'unchanged' | 'rejected';
  reason?: string;
}

@Entity('price_feed_uploads')
export class PriceFeedUpload {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  brandId: number;

  @Column()
  uploadedById: number;

  @Column({ length: 120 })
  fileName: string;

  @Column({ type: 'int' })
  totalRows: number;

  @Column({ type: 'int' })
  importedRows: number;

  @Column({ type: 'int' })
  updatedRows: number;

  @Column({ type: 'int' })
  rejectedRows: number;

  /** Row-by-row validation report. */
  @Column({ type: 'simple-json' })
  report: FeedRowReport[];

  @CreateDateColumn()
  createdAt: Date;
}

/** The brand's current official price at one listing. Unique per listing, so a re-upload updates it. */
@Entity('official_prices')
export class OfficialPrice {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  brandId: number;

  @Index({ unique: true })
  @Column()
  listingId: number;

  @ManyToOne(() => Listing, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'listingId' })
  listing: Relation<Listing>;

  @Column(moneyColumn)
  price: number;

  @Column()
  uploadId: number;

  @UpdateDateColumn()
  updatedAt: Date;
}

// ---------- B3 ----------

@Entity('competitor_tracks')
@Unique(['brandId', 'ownProductId', 'competitorProductId'])
export class CompetitorTrack {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  brandId: number;

  @Column()
  ownProductId: number;

  @ManyToOne(() => Product, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'ownProductId' })
  ownProduct: Relation<Product>;

  @Column()
  competitorProductId: number;

  @ManyToOne(() => Product, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'competitorProductId' })
  competitorProduct: Relation<Product>;

  /** manual = picked by the brand, auto = accepted from the auto-match suggestions. */
  @Column({ type: 'varchar', length: 10, default: 'manual' })
  source: 'manual' | 'auto';

  @CreateDateColumn()
  createdAt: Date;
}

// ---------- B4 ----------

@Entity('map_rules')
export class MapRule {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  brandId: number;

  @Index({ unique: true })
  @Column()
  variantId: number;

  @ManyToOne(() => ProductVariant, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'variantId' })
  variant: Relation<ProductVariant>;

  /** Minimum advertised price: a verified price below it is a violation. */
  @Column({ ...moneyColumn, nullable: true })
  minAdvertisedPrice: number | null;

  /** A verified price above the MSRP is a violation too. */
  @Column({ ...moneyColumn, nullable: true })
  msrp: number | null;

  @Column({ default: true })
  active: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

export enum ViolationStatus {
  New = 'New',
  Acknowledged = 'Acknowledged',
  Resolved = 'Resolved',
}

@Entity('map_violations')
@Index(['ruleId', 'listingId', 'kind', 'status'])
export class MapViolation {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  brandId: number;

  @Column()
  ruleId: number;

  @ManyToOne(() => MapRule, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'ruleId' })
  rule: Relation<MapRule>;

  @Column()
  listingId: number;

  @ManyToOne(() => Listing, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'listingId' })
  listing: Relation<Listing>;

  @Column({ type: 'simple-enum', enum: ['below_map', 'above_msrp'] })
  kind: 'below_map' | 'above_msrp';

  /** Latest verified price that breaks the rule. */
  @Column(moneyColumn)
  observedPrice: number;

  /** The MAP or MSRP that was broken. */
  @Column(moneyColumn)
  threshold: number;

  @Column({ type: 'simple-enum', enum: ViolationStatus, default: ViolationStatus.New })
  status: ViolationStatus;

  @Column({ type: 'datetime' })
  firstSeenAt: Date;

  @Column({ type: 'datetime' })
  lastSeenAt: Date;

  /** false once a later scan sees the price back inside the rule (the brand still closes it). */
  @Column({ default: true })
  stillBreaking: boolean;

  @Column({ type: 'varchar', length: 300, nullable: true })
  note: string | null;

  @Column({ type: 'datetime', nullable: true })
  acknowledgedAt: Date | null;

  @Column({ type: 'datetime', nullable: true })
  resolvedAt: Date | null;
}

// ---------- B5 / B7 / B9 ----------

export type DemandEventType = 'search' | 'product_view' | 'watchlist_add' | 'alert_trigger';

/**
 * One demand signal. `actorKey` is a SHA-256 hash of the user id (or of the IP for guests),
 * so dashboards can count distinct customers without knowing who they are.
 */
@Entity('demand_events')
@Index(['type', 'createdAt'])
@Index(['productId', 'createdAt'])
export class DemandEvent {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'simple-enum', enum: ['search', 'product_view', 'watchlist_add', 'alert_trigger'] })
  type: DemandEventType;

  @Column({ type: 'int', nullable: true })
  productId: number | null;

  @Column({ type: 'int', nullable: true })
  categoryId: number | null;

  @Column({ type: 'int', nullable: true })
  regionId: number | null;

  @Column({ type: 'varchar', length: 120, nullable: true })
  query: string | null;

  @Column({ length: 64 })
  actorKey: string;

  @Column({ type: 'datetime' })
  createdAt: Date;
}

// ---------- B6 ----------

@Entity('order_uploads')
export class OrderUpload {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  brandId: number;

  @Column()
  uploadedById: number;

  @Column({ length: 120 })
  fileName: string;

  @Column({ type: 'int' })
  acceptedRows: number;

  @Column({ type: 'int' })
  rejectedRows: number;

  @Column({ type: 'simple-json' })
  report: Array<{ line: number; reason: string }>;

  @CreateDateColumn()
  createdAt: Date;
}

@Entity('order_records')
@Index(['brandId', 'customerHash'])
export class OrderRecord {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  uploadId: number;

  @ManyToOne(() => OrderUpload, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'uploadId' })
  upload: Relation<OrderUpload>;

  @Column()
  brandId: number;

  /** SHA-256 of (server pepper + the already-hashed id from the file). Never the raw id. */
  @Column({ length: 64 })
  customerHash: string;

  @Column()
  productId: number;

  @ManyToOne(() => Product, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'productId' })
  product: Relation<Product>;

  @Column({ type: 'datetime' })
  orderDate: Date;

  @Column(moneyColumn)
  amount: number;

  /** Units in the order line (B9 can use uploaded sales as demand). */
  @Column({ type: 'int', default: 1 })
  quantity: number;
}
