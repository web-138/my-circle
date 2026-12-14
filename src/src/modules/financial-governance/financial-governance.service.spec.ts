import { ForbiddenException } from '@nestjs/common';
import { SafeguardService } from '../../core/safeguard.service';
import { FinancialGovernanceService } from './financial-governance.service';

describe('FinancialGovernanceService', () => {
  const mockPrisma = {
    disbursementApproval: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
  } as any;
  const mockAudit = { logAndEmit: jest.fn() } as any;
  const service = new FinancialGovernanceService(mockPrisma, new SafeguardService(), mockAudit);

  beforeEach(() => jest.clearAllMocks());

  it('blocks requester from self-approving disbursement (BR-005)', async () => {
    mockPrisma.disbursementApproval.findUnique.mockResolvedValue({
      id: 'd1',
      circleId: 'c1',
      requestedByUserId: 'u1',
      approversJson: [],
    });
    await expect(service.approveDisbursement('u1', 'c1', 'd1')).rejects.toThrow(ForbiddenException);
  });

  it('requires 2 independent approvers before marking approved (OQ-003)', async () => {
    mockPrisma.disbursementApproval.findUnique.mockResolvedValue({
      id: 'd1',
      circleId: 'c1',
      requestedByUserId: 'u1',
      approversJson: [],
    });
    mockPrisma.disbursementApproval.update.mockResolvedValue({ id: 'd1', status: 'pending' });
    await service.approveDisbursement('u2', 'c1', 'd1');
    expect(mockPrisma.disbursementApproval.update).toHaveBeenCalledWith(
      expect.objectContaining({ data: { approversJson: ['u2'], status: 'pending' } }),
    );
  });
});
