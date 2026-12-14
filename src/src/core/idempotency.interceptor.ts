import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Observable, of, tap } from 'rxjs';

/**
 * In-memory Idempotency Interceptor (`API-002`).
 * Deduplicates state-mutating requests carrying `Idempotency-Key` (replace with Redis store in multi-instance prod).
 */
@Injectable()
export class IdempotencyInterceptor implements NestInterceptor {
  private readonly cache = new Map<string, unknown>();

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const req = context.switchToHttp().getRequest();
    const key: string | undefined = req?.headers?.['idempotency-key'];
    if (!key || req?.method === 'GET') {
      return next.handle();
    }

    const cacheKey = `${req.method}:${req.url}:${key}`;
    if (this.cache.has(cacheKey)) {
      return of(this.cache.get(cacheKey));
    }

    return next.handle().pipe(
      tap((res) => {
        this.cache.set(cacheKey, res);
      }),
    );
  }
}
