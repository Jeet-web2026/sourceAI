import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Plans } from './plan.entity';

@Entity('plan_features')
export class PlanFeature {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column()
    title!: string;

    @Column({ type: 'int', default: 0 })
    sortOrder!: number;

    @Column()
    planId!: string;

    @ManyToOne(() => Plans, (plan) => plan.features, {
        nullable: false,
        onDelete: 'CASCADE',
    })
    @JoinColumn({ name: 'planId' })
    plan!: Plans;
}