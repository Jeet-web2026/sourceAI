import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { User } from './user.entity';
import { Plans } from '../../plans/model/plan.entity';
import { PaymentProvider } from '../../payments/gateways/payment-gateway.interface';

export enum TransactionType {
  SUBSCRIPTION = 'subscription',
  CREDIT_PACK = 'credit_pack',
}

export enum TransactionStatus {
  PENDING = 'pending',
  PAID = 'paid',
  FAILED = 'failed',
  REFUNDED = 'refunded',
  CANCELLED = 'cancelled'
}

@Entity('payment_transactions')
@Unique(['provider', 'providerPaymentId'])
@Index(['userId', 'createdAt'])
export class UserPaymentTransaction {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'uuid' })
  userId!: string;

  @ManyToOne(() => User, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'userId' })
  user!: User;

  @Column({ type: 'uuid', nullable: true })
  planId!: string | null;

  @ManyToOne(() => Plans, { nullable: true, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'planId' })
  plan!: Plans | null;

  @Column({ type: 'enum', enum: TransactionType })
  type!: TransactionType;

  @Column({
    type: 'enum',
    enum: TransactionStatus,
    default: TransactionStatus.PENDING,
  })
  status!: TransactionStatus;

  @Column()
  description!: string;

  @Column({ type: 'int' })
  amount!: number;

  @Column({ length: 3 })
  currency!: string;

  @Column({ type: 'int', default: 0 })
  creditsAdded!: number;

  @Column({ type: 'enum', enum: PaymentProvider, nullable: true })
  provider!: PaymentProvider | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  failureReason!: string | null;

  @Column({ type: 'varchar', nullable: true })
  providerPaymentId!: string | null;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;
}
