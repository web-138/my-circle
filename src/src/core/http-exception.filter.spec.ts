import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { HttpExceptionFilter } from './http-exception.filter';

describe('HttpExceptionFilter', () => {
  const filter = new HttpExceptionFilter();

  const runFilter = (exception: unknown) => {
    const json = jest.fn();
    const status = jest.fn().mockReturnValue({ json });
    const host = {
      switchToHttp: () => ({
        getResponse: () => ({ status }),
        getRequest: () => ({ headers: { 'x-request-id': 'req-123' } }),
      }),
    } as any;
    filter.catch(exception, host);
    return { statusCode: status.mock.calls[0][0], body: json.mock.calls[0][0] };
  };

  it('maps self-approval block to FORBIDDEN_SELF_APPROVAL', () => {
    const res = runFilter(new ForbiddenException('Self-approval blocked (verification): independent reviewer required'));
    expect(res.statusCode).toBe(403);
    expect(res.body.error.code).toBe('FORBIDDEN_SELF_APPROVAL');
    expect(res.body.error.request_id).toBe('req-123');
  });

  it('maps BadRequestException to VALIDATION_ERROR', () => {
    const res = runFilter(new BadRequestException('Invalid payload'));
    expect(res.statusCode).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });
});
