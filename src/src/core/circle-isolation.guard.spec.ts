import { ForbiddenException } from '@nestjs/common';
import { CircleIsolationGuard } from './circle-isolation.guard';

describe('CircleIsolationGuard', () => {
  const mockPrisma = {
    circleMembership: {
      findUnique: jest.fn(),
    },
  } as any;

  const guard = new CircleIsolationGuard(mockPrisma);

  const makeCtx = (circleId?: string, userId?: string) =>
    ({
      switchToHttp: () => ({
        getRequest: () => ({
          params: circleId ? { circleId } : {},
          user: userId ? { id: userId } : undefined,
        }),
      }),
    }) as any;

  beforeEach(() => jest.clearAllMocks());

  it('allows routes without :circleId', async () => {
    await expect(guard.canActivate(makeCtx(undefined, 'u1'))).resolves.toBe(true);
  });

  it('blocks access when user is not an active member (BR-002)', async () => {
    mockPrisma.circleMembership.findUnique.mockResolvedValue(null);
    await expect(guard.canActivate(makeCtx('c1', 'u1'))).rejects.toThrow(ForbiddenException);
  });

  it('allows access when user has active membership', async () => {
    mockPrisma.circleMembership.findUnique.mockResolvedValue({ id: 'm1', status: 'active', roles: [] });
    await expect(guard.canActivate(makeCtx('c1', 'u1'))).resolves.toBe(true);
  });
});
