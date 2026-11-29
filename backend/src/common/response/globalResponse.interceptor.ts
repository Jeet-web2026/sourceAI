import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
  StreamableFile,
} from '@nestjs/common';
import { Response } from 'express';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface ApiResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T | null;
  timestamp: string;
}

@Injectable()
export class GlobalResponseHandler<T> implements NestInterceptor<
  T,
  ApiResponse<T> | StreamableFile
> {
  intercept(
    context: ExecutionContext,
    next: CallHandler<T>,
  ): Observable<ApiResponse<T> | StreamableFile> {
    const response = context.switchToHttp().getResponse<Response>();

    return next.handle().pipe(
      map((data) => {
        if (data instanceof StreamableFile) return data;

        const responsestatusCode = response.statusCode;
        const success =
          responsestatusCode >= 200 && responsestatusCode < 400;

        return {
          success,
          statusCode: responsestatusCode,
          message: 'Request successful',
          data: data ?? null,
          timestamp: new Date().toISOString(),
        };
      }),
    );
  }
}
