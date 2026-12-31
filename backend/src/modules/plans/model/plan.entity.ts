import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { PlanFeature } from './plan-feature.entity';

@Entity('plans')
export class Plans {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ unique: true })
  code!: string;

  @Column()
  planName!: string;

  @Column({ type: 'text' })
  description!: string;

  @Column({ type: 'int', nullable: true })
  planPrice!: number | null;

  @Column({ length: 3, default: 'USD' })
  currency!: string;

  @Column({ type: 'int', nullable: true })
  validityDays!: number | null;

  @Column({ default: false })
  isRecommended!: boolean;

  @Column({ default: true })
  isActive!: boolean;

  @Column({ type: 'int', default: 0 })
  sortOrder!: number;

  @Column({ type: 'varchar', nullable: true })
  razorpayPlanId!: string | null;

  @Column({ type: 'int', default: 0 })
  credits!: number;

  @Column({ type: 'varchar', nullable: true })
  stripePriceId!: string | null;

  @OneToMany(() => PlanFeature, (feature) => feature.plan, { cascade: true })
  features!: PlanFeature[];

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
