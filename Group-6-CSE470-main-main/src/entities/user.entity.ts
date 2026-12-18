import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';
import { decimalTransformer } from './column-transformers.js';

export enum UserRole {
  Customer = 'customer',
  Moderator = 'moderator',
  BrandAdmin = 'brand_admin', // B1: approved brand's owner (catalog, plan, team)
  BrandAnalyst = 'brand_analyst', // B1: brand team member, read-only dashboards
  Admin = 'admin',
}

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 80 })
  name: string;

  @Index({ unique: true })
  @Column({ length: 120 })
  email: string;

  /** bcrypt hash. `select: false` keeps it out of every normal query. */
  @Column({ length: 100, select: false })
  passwordHash: string;

  @Column({ type: 'simple-enum', enum: UserRole, default: UserRole.Customer })
  role: UserRole;

  /** Community trust weight (0.2 – 3.0). Used as the weight of this user's votes. */
  @Column({ type: 'decimal', precision: 4, scale: 2, default: 1.0, transformer: decimalTransformer })
  trustScore: number;

  /** Only set for brand_admin / brand_analyst accounts: the brand whose team they belong to (B1). */
  @Column({ type: 'int', nullable: true })
  brandId: number | null;

  /** P7: set when the user deleted their account. The row stays (anonymized) so price data keeps its history. */
  @Column({ type: 'datetime', nullable: true })
  deletedAt: Date | null;

  @CreateDateColumn()
  createdAt: Date;
}
