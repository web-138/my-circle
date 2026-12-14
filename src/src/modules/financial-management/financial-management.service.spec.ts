import { BadRequestException } from '@nestjs/common';
import { FinancialManagementService } from './financial-management.service';

describe('FinancialManagementService', () => {
  const mockPrisma = {
    contribution: { create: jest.fn() },
    statementMatchRow: { findUnique: jest.fn(), update: jest.fn() },
    reconciledReceipt: { findUnique: jest.fn(), create: jest.fn() },
    $transaction: jest.fn(),
  } as any;
  const mockAudit = { logAndEmit: jest.fn() } as any;
  const service = new FinancialManagementService(mockPrisma, mockAudit);

  beforeEach(() => jest.clearAllMocks());

  it('rejects screenshot-only payment proof (BR-004)', async () => {
    await expect(
      service.recordContribution('u1', 'c1', {
        ledgerId: 'l1',
        userId: 'u1',
        amountKes: 1000,
        reconciliationType: 'manual',
        proofType: 'screenshot_only',
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('blocks direct commit of unreviewed statement row', async () => {
    mockPrisma.statementMatchRow.findUnique.mockResolvedValue({
      id: 'r1',
      circleId: 'c1',
      stage: 'staged',
      approved: false,
    });
    await expect(service.commitReviewedMatches('u1', 'c1', ['r1'])).rejects.toThrow(BadRequestException);
  });
});
