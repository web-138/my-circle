import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus } from '@nestjs/common';
import { randomUUID } from 'node:crypto';

/**
 * Standardised API Error Envelope (`API-002`) aligned with `web/contracts.ts` `RepoErrorCode`.
 */
@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();
    const request = ctx.getRequest();

    const status =
      exception instanceof HttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;

    const raw =
      exception instanceof HttpException ? exception.getResponse() : 'Internal server error';

    const message =
      typeof raw === 'string'
        ? raw
        : Array.isArray((raw as any)?.message)
          ? (raw as any).message.join('; ')
          : (raw as any)?.message || 'Request failed';

    const code = this.mapStatusToCode(status, message);
    const requestId = request?.headers?.['x-request-id'] || randomUUID();

    response.status(status).json({
      error: {
        code,
        message,
        request_id: requestId,
      },
    });
  }

  private mapStatusToCode(status: number, message: string): string {
    if (message.includes('Self-approval blocked')) return 'FORBIDDEN_SELF_APPROVAL';
    if (message.includes('Minor safeguarding')) return 'FORBIDDEN_MINOR_SAFEGUARD';
    if (message.includes('PRIVACY_BOUNDARY') || message.includes('Active membership')) {
      return 'PRIVACY_BOUNDARY_VIOLATION';
    }
    if (message.includes('locked') || message.includes('immutable')) return 'WRITE_BLOCKED';
    if (message.includes('transition') || message.includes('candidates')) return 'INVALID_TRANSITION';
    if (status === HttpStatus.UNAUTHORIZED) return 'UNAUTHORIZED';
    if (status === HttpStatus.FORBIDDEN) return 'WRITE_BLOCKED';
    if (status === HttpStatus.NOT_FOUND) return 'NOT_FOUND';
    if (status === HttpStatus.CONFLICT) return 'DUPLICATE_OPERATION';
    if (status === HttpStatus.BAD_REQUEST) return 'VALIDATION_ERROR';
    return 'INTERNAL_ERROR';
  }
}
