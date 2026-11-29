import { HttpStatus } from '@nestjs/common';

export class ApiResponseDto<T = unknown> {
  success!: boolean;
  statusCode!: number;
  message!: string;
  data!: T | null;
  errors!: FieldErrors | null;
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

export type FieldErrors = Record<string, string[]>;
