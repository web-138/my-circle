import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { PlatformAdministrationService } from './platform-administration.service';

describe('PlatformAdministrationService', () => {
  const mockPrisma = {
    circle: { findUnique: jest.fn(), update: jest.fn() },
    user: { findUnique: jest.fn(), update: jest.fn() },
    verificationRequest: { findUnique: jest.fn(), update: jest.fn() },
    supportTicket: { findUnique: jest.fn(), update: jest.fn() },
  } as any;

  const mockAudit = {
    logAndEmit: jest.fn().mockResolvedValue(undefined),
  } as any;

  const service = new PlatformAdministrationService(mockPrisma, mockAudit);

  beforeEach(() => jest.clearAllMocks());

  it('requires a policy reason when updating Circle status (DEC-47)', async () => {
    await expect(
      service.updateCircleStatus('admin-1', 'c1', { status: 'suspended', reason: '   ' }),
    ).rejects.toThrow(BadRequestException);
  });

  it('logs audit + outbox event when suspending a Circle', async () => {
    mockPrisma.circle.findUnique.mockResolvedValue({ id: 'c1', status: 'active' });
    mockPrisma.circle.update.mockResolvedValue({ id: 'c1', name: 'Test', slug: 'test', status: 'suspended', visibility: 'private' });

    const res = await service.updateCircleStatus('admin-1', 'c1', {
      status: 'suspended',
      reason: 'Reported spam activity',
    });

    expect(res.status).toBe('suspended');
    expect(mockAudit.logAndEmit).toHaveBeenCalledWith(
      expect.objectContaining({
        actorUserId: 'admin-1',
        circleId: 'c1',
        action: 'admin.circle_status_updated',
        eventName: 'admin.policy_enforced',
      }),
    );
  });

  it('blocks staff from revoking their own platform role', async () => {
    await expect(
      service.assignStaffRole('admin-1', 'admin-1', { platformRole: null }),
    ).rejects.toThrow(ForbiddenException);
  });

  it('blocks staff from reviewing their own verification request', async () => {
    mockPrisma.verificationRequest.findUnique.mockResolvedValue({ id: 'vr-1', userId: 'admin-1', tier: 'tier_2' });
    await expect(
      service.reviewVerification('admin-1', 'vr-1', { decision: 'approved' }),
    ).rejects.toThrow(ForbiddenException);
  });
});
