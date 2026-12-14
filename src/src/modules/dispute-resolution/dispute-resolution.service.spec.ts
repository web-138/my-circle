import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { DisputeResolutionService } from './dispute-resolution.service';

describe('DisputeResolutionService', () => {
  const mockPrisma = {
    dispute: { findUnique: jest.fn(), update: jest.fn() },
    mediationDossier: { findUnique: jest.fn(), update: jest.fn() },
  } as any;
  const mockAudit = { logAndEmit: jest.fn() } as any;
  const service = new DisputeResolutionService(mockPrisma, mockAudit);

  beforeEach(() => jest.clearAllMocks());

  it('recuses involved parties from reviewing their own dispute (BR-007)', async () => {
    mockPrisma.dispute.findUnique.mockResolvedValue({
      id: 'disp1',
      circleId: 'c1',
      filedByUserId: 'u1',
      againstUserId: 'u2',
    });
    await expect(service.assignReviewer('u3', 'c1', 'disp1', 'u2')).rejects.toThrow(ForbiddenException);
  });

  it('enforces sequential mediation stage progression', async () => {
    mockPrisma.mediationDossier.findUnique.mockResolvedValue({
      id: 'dos1',
      circleId: 'c1',
      stage: 'intake',
    });
    await expect(service.advanceMediationStage('c1', 'dos1', 'closed')).rejects.toThrow(BadRequestException);
  });
});
