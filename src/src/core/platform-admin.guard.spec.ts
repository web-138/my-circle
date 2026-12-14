import { ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { PlatformAdminGuard } from './platform-admin.guard';

describe('PlatformAdminGuard', () => {
  const mockPrisma = {
    user: {
      findUnique: jest.fn(),
    },
  } as any;

  const guard = new PlatformAdminGuard(mockPrisma);

  const makeCtx = (userId?: string) =>
    ({
      switchToHttp: () => ({
        getRequest: () => ({
          user: userId ? { id: userId } : undefined,
        }),
      }),
    }) as any;

  beforeEach(() => jest.clearAllMocks());

  it('rejects unauthenticated requests', async () => {
    await expect(guard.canActivate(makeCtx(undefined))).rejects.toThrow(UnauthorizedException);
  });

  it('rejects non-staff Circle members (DEC-47)', async () => {
    mockPrisma.user.findUnique.mockResolvedValue({ id: 'u1', platformRole: null, staffPermissions: [] });
    await expect(guard.canActivate(makeCtx('u1'))).rejects.toThrow(ForbiddenException);
  });

  it('allows valid platform staff', async () => {
    mockPrisma.user.findUnique.mockResolvedValue({
      id: 'admin-1',
      platformRole: 'super_admin',
      staffPermissions: ['*'],
      email: 'admin@mycircle.ke',
      displayName: 'Platform Admin',
    });
    await expect(guard.canActivate(makeCtx('admin-1'))).resolves.toBe(true);
  });
});
