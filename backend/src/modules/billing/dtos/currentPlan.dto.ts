import { ApiProperty } from '@nestjs/swagger';
import { SubscriptionStatus } from '../../user/model/user-subscription.entity';

export class CurrentPlanResponseDto {
  @ApiProperty() planName!: string;
  @ApiProperty({ enum: SubscriptionStatus }) status!: SubscriptionStatus;
  @ApiProperty({ type: Number, nullable: true }) amount!: number | null;
  @ApiProperty({ type: String, nullable: true }) currency!: string | null;
  @ApiProperty({ type: Date, nullable: true }) renewsAt!: Date | null;
  @ApiProperty() cancelAtPeriodEnd!: boolean;
  @ApiProperty() creditsTotal!: number;
  @ApiProperty() creditsUsed!: number;
  @ApiProperty() creditsAvailable!: number;
  @ApiProperty({ type: Date, nullable: true }) creditsResetAt!: Date | null;
  @ApiProperty({ type: String, nullable: true }) nxtPlan!: string | null;
}

export class CurrentSubscriptionResponseDto {
  @ApiProperty({ type: () => CurrentPlanResponseDto, nullable: true })
  subscription!: CurrentPlanResponseDto | null;
}
