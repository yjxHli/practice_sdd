import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface ApiResponse<T> {
  code: number;
  data: T;
  message: string;
}

@Injectable()
export class TransformInterceptor<T> implements NestInterceptor<T, ApiResponse<T>> {
  intercept(context: ExecutionContext, next: CallHandler): Observable<ApiResponse<T>> {
    const response = context.switchToHttp().getResponse();
    if (response.headersSent) return next.handle();
    return next.handle().pipe(map(data => {
      if (data && typeof data === 'object' && 'code' in data && 'data' in data && 'message' in data) {
        return data;
      }
      return { code: 0, data, message: 'ok' };
    }));
  }
}
