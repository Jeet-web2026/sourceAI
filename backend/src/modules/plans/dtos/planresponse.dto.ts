import { ApiProperty } from '@nestjs/swagger';
import { Plans } from '../model/plan.entity';
import { PlanFeatureResponseDto } from './planfeatureresponse.dto';

export class PlanResponseDto {
    @ApiProperty({ format: 'uuid' })
    id!: string;

    @ApiProperty({ example: 'pro_monthly' })
    code!: string;

    @ApiProperty({ example: 'Pro' })
    planName!: string;

    @ApiProperty({ example: 'For entrepreneurs and founders.' })
    description!: string;

    @ApiProperty({ type: Number, nullable: true, example: 1900, description: 'In cents' })
    planPrice!: number | null;

    @ApiProperty({ example: 'USD' })
    currency!: string;

    @ApiProperty({ type: Number, nullable: true, example: 30 })
    validityDays!: number | null;

    @ApiProperty({ example: true })
    isRecommended!: boolean;

    @ApiProperty({ type: () => [PlanFeatureResponseDto] })
    features!: PlanFeatureResponseDto[];

    static fromEntity(plan: Plans): PlanResponseDto {
        return {
            id: plan.id,
            code: plan.code,
            planName: plan.planName,
            description: plan.description,
            planPrice: plan.planPrice,
            currency: plan.currency,
            validityDays: plan.validityDays,
            isRecommended: plan.isRecommended,
            features: plan.features.map(({ id, title }) => ({ id, title })),
        };
    }
}