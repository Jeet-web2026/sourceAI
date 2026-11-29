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
import { ApiResponseDto } from '../dto/api-response.dto';

@Injectable()
export class GlobalResponseHandler implements NestInterceptor {
  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<ApiResponseDto | StreamableFile> {
    const response = context.switchToHttp().getResponse<Response>();

    return next.handle().pipe(
      map((result: unknown) => {
        if (result instanceof StreamableFile) return result;

        if (result instanceof ApiResponseDto) {
          result.statusCode = response.statusCode;
          return result;
        }

        return ApiResponseDto.success(
          result,
          'Request successful',
          response.statusCode,
        );
      }),
    );
  }
}
