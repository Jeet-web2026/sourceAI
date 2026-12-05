import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Exclude, Expose } from 'class-transformer';

@Exclude()
export class UserSummaryDto {
  @Expose()
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000' })
  id!: string;

  @Expose()
  @ApiProperty({ example: 'Aarav Sen' })
  name!: string;

  @Expose()
  @ApiProperty({ example: 'aarav@example.com' })
  email!: string;

  @Expose()
  @ApiPropertyOptional({ example: '2026-12-05T11:27:00.000Z', nullable: true })
  lastLoginAt!: Date | null;

  @Expose()
  @ApiProperty({ example: '2026-12-05T11:27:00.000Z' })
  signedUpAt!: Date;

  @Expose()
  @ApiProperty({ example: true })
  isEmailVerified!: boolean;
}
