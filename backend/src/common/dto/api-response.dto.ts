import { HttpStatus } from '@nestjs/common';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export type FieldErrors = Record<string, string[]>;

export class ApiResponseDto<T = unknown> {
  @ApiProperty({ example: true })
  success!: boolean;

  @ApiProperty({ example: 200 })
  statusCode!: number;

  @ApiProperty({ example: 'Request successful' })
  message!: string;

  @ApiPropertyOptional({ nullable: true })
  data!: T | null;

  @ApiPropertyOptional({
    type: 'object',
    additionalProperties: {
      type: 'array',
      items: { type: 'string' },
    },
    example: null,
    nullable: true,
  })
  errors!: FieldErrors | null;

  @ApiProperty({ example: '2026-12-05T04:49:00.000Z' })
  timestamp!: string;

  private constructor(partial: Partial<ApiResponseDto<T>>) {
    Object.assign(this, partial, { timestamp: new Date().toISOString() });
  }

  static success<T>(
    data: T,
    message = 'Request successful',
    statusCode = HttpStatus.OK,
  ) {
    return new ApiResponseDto<T>({
      success: true,
      statusCode,
      message,
      data: data ?? null,
      errors: null,
    });
  }

  static error(
    message: string,
    statusCode = HttpStatus.INTERNAL_SERVER_ERROR,
    errors: FieldErrors | null = null,
  ) {
    return new ApiResponseDto<null>({
      success: false,
      statusCode,
      message,
      data: null,
      errors,
    });
  }
}
