import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsInt, IsNotEmpty, IsString, Length, Min, ValidateIf } from 'class-validator';

export class CreatePlanDto {
    @ApiProperty({ example: 'pro' })
    @IsString() @IsNotEmpty()
    code!: string;

    @ApiProperty({ example: 'Pro' })
    @IsString() @IsNotEmpty()
    planName!: string;

    @ApiProperty({ example: 'For regular users' })
    @IsString() @IsNotEmpty()
    description!: string;

    @ApiProperty({ type: Number, nullable: true, example: 900 })
    @ValidateIf((_, v) => v !== null) @IsInt() @Min(0)
    planPrice!: number | null;

    @ApiProperty({ example: 'USD' })
    @IsString() @Length(3, 3)
    currency!: string;

    @ApiProperty({ type: Number, nullable: true, example: 30 })
    @ValidateIf((_, v) => v !== null) @IsInt() @Min(1)
    validityDays!: number | null;

    @ApiProperty({ example: true })
    @IsBoolean()
    isRecommended!: boolean;

    @ApiProperty({ example: true })
    @IsBoolean()
    isActive!: boolean;

    @ApiProperty({ example: 2 })
    @IsInt() @Min(0)
    sortOrder!: number;

    @ApiProperty({ type: String, nullable: true, example: null })
    @ValidateIf((_, v) => v !== null) @IsString()
    razorpayPlanId!: string | null;

    @ApiProperty({ type: String, nullable: true, example: null })
    @ValidateIf((_, v) => v !== null) @IsString()
    stripePriceId!: string | null;
}