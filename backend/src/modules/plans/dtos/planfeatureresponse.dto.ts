import { ApiProperty } from '@nestjs/swagger';

export class PlanFeatureResponseDto {
    @ApiProperty({ format: 'uuid' })
    id!: string;

    @ApiProperty({ example: 'Higher upload limits' })
    title!: string;
}