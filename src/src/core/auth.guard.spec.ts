import { UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from './auth.guard';

function executionContext(request: Record<string, unknown>) {
  return {
    switchToHttp: () => ({ getRequest: () => request }),
  } as any;
}

describe('AuthGuard development identity boundary', () => {
  const originalNodeEnv = process.env.NODE_ENV;
  const originalAuthDevMode = process.env.AUTH_DEV_MODE;

  afterEach(() => {
    if (originalNodeEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = originalNodeEnv;
    if (originalAuthDevMode === undefined) delete process.env.AUTH_DEV_MODE;
    else process.env.AUTH_DEV_MODE = originalAuthDevMode;
  });

  it('does not accept an x-user-id header in production even if dev mode is misconfigured', async () => {
    process.env.NODE_ENV = 'production';
    process.env.AUTH_DEV_MODE = 'true';
    const guard = new AuthGuard();

    await expect(
      guard.canActivate(executionContext({ headers: { 'x-user-id': 'spoofed-user' } })),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('accepts the local development identity header outside production', async () => {
    process.env.NODE_ENV = 'test';
    process.env.AUTH_DEV_MODE = 'true';
    const request: Record<string, unknown> = {
      headers: { 'x-user-id': 'local-test-user' },
    };
    const guard = new AuthGuard();

    await expect(guard.canActivate(executionContext(request))).resolves.toBe(true);
    expect(request.user).toMatchObject({ id: 'local-test-user' });
  });
});
