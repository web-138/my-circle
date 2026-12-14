import { BadRequestException, ConflictException } from '@nestjs/common';
import { CircleLifecycleService } from './circle-lifecycle.service';

describe('CircleLifecycleService', () => {
  const mockPrisma = {
    invitation: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    circleMembership: {
      findUnique: jest.fn(),
      create: jest.fn(),
    },
    $transaction: jest.fn(),
  } as any;
  const mockAudit = { logAndEmit: jest.fn() } as any;
  const service = new CircleLifecycleService(mockPrisma, mockAudit);

  beforeEach(() => jest.clearAllMocks());

  it('blocks already redeemed invite (single-use)', async () => {
    mockPrisma.invitation.findUnique.mockResolvedValue({ id: 'i1', status: 'redeemed' });
    await expect(service.redeemInvite('u2', 'INV-1234')).rejects.toThrow(BadRequestException);
  });

  it('marks expired invite and rejects redemption', async () => {
    mockPrisma.invitation.findUnique.mockResolvedValue({
      id: 'i1',
      status: 'active',
      expiresAt: new Date(Date.now() - 1000),
    });
    await expect(service.redeemInvite('u2', 'INV-1234')).rejects.toThrow(BadRequestException);
    expect(mockPrisma.invitation.update).toHaveBeenCalledWith({
      where: { id: 'i1' },
      data: { status: 'expired' },
    });
  });

  it('blocks duplicate active membership', async () => {
    mockPrisma.invitation.findUnique.mockResolvedValue({
      id: 'i1',
      circleId: 'c1',
      status: 'active',
      expiresAt: new Date(Date.now() + 60_000),
    });
    mockPrisma.circleMembership.findUnique.mockResolvedValue({ id: 'm1', status: 'active' });
    await expect(service.redeemInvite('u2', 'INV-1234')).rejects.toThrow(ConflictException);
  });
});
