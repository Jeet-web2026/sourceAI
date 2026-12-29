import {
    Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToOne,
    PrimaryGeneratedColumn, UpdateDateColumn,
} from 'typeorm';
import { User } from './user.entity';
import { Plans } from '../../plans/model/plan.entity';
import { PaymentProvider } from '../../payments/gateways/payment-gateway.interface';

export enum SubscriptionStatus {
    ACTIVE = 'active',
    PAST_DUE = 'past_due',
    CANCELLED = 'cancelled',
    EXPIRED = 'expired',
}

@Entity('user_subscriptions')
export class UserSubscription {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column({ type: 'uuid', unique: true })
    userId!: string;

    @OneToOne(() => User, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'userId' })
    user!: User;

    @Column({ type: 'uuid' })
    planId!: string;

    @ManyToOne(() => Plans, { onDelete: 'RESTRICT' })
    @JoinColumn({ name: 'planId' })
    plan!: Plans;

    @Column({ type: 'enum', enum: SubscriptionStatus, default: SubscriptionStatus.ACTIVE })
    status!: SubscriptionStatus;

    @Column({ type: 'enum', enum: PaymentProvider, nullable: true })
    provider!: PaymentProvider | null;

    @Column({ type: 'varchar', unique: true, nullable: true })
    providerSubscriptionId!: string | null;

    @Column({ type: 'timestamptz', nullable: true })
    currentPeriodEnd!: Date | null;

    @Column({ default: false })
    cancelAtPeriodEnd!: boolean;

    @Column({ type: 'int', default: 0 })
    monthlyCredits!: number;

    @Column({ type: 'int', default: 0 })
    creditsUsed!: number;

    @Column({ type: 'int', default: 0 })
    extraCredits!: number;

    @Column({ type: 'timestamptz', nullable: true })
    creditsResetAt!: Date | null;

    @CreateDateColumn({ type: 'timestamptz' })
    createdAt!: Date;

    @UpdateDateColumn({ type: 'timestamptz' })
    updatedAt!: Date;
}