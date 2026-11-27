import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable, finalize } from 'rxjs';

interface TimedResponse {
  setHeader(name: string, value: string): void;
}

@Injectable()
export class ResponseTimeInterceptor implements NestInterceptor<unknown, unknown> {
  intercept(
    context: ExecutionContext,
    next: CallHandler<unknown>,
  ): Observable<unknown> {
    const response = context.switchToHttp().getResponse<TimedResponse>();
    const startedAt = Date.now();

    return next.handle().pipe(
      finalize(() => {
        response.setHeader('X-Response-Time', `${Date.now() - startedAt}ms`);
      }),
    );
  }
}
