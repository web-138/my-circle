import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { GovernanceAndVotingService } from './governance-and-voting.service';

describe('GovernanceAndVotingService', () => {
  const mockPrisma = {
    election: { findUnique: jest.fn(), update: jest.fn() },
    electionBallot: { create: jest.fn() },
  } as any;
  const mockAudit = { logAndEmit: jest.fn() } as any;
  const service = new GovernanceAndVotingService(mockPrisma, mockAudit);

  beforeEach(() => jest.clearAllMocks());

  it('blocks opening an election with fewer than 2 candidates', async () => {
    mockPrisma.election.findUnique.mockResolvedValue({
      id: 'e1',
      circleId: 'c1',
      stage: 'vetting',
      candidatesJson: [{ id: 'cand1', name: 'Amina' }],
    });
    await expect(service.transitionElection('c1', 'e1', 'open')).rejects.toThrow(BadRequestException);
  });

  it('blocks transitions on a closed election', async () => {
    mockPrisma.election.findUnique.mockResolvedValue({ id: 'e1', circleId: 'c1', stage: 'closed' });
    await expect(service.transitionElection('c1', 'e1', 'open')).rejects.toThrow(ForbiddenException);
  });

  it('returns non-identifying receipt on secret ballot', async () => {
    mockPrisma.election.findUnique.mockResolvedValue({ id: 'e1', circleId: 'c1', stage: 'open' });
    mockPrisma.electionBallot.create.mockResolvedValue({});
    const receipt = await service.castSecretBallot('u1', 'c1', 'e1', 'cand1');
    expect(receipt.receiptCode).toMatch(/^RCPT-/);
    expect((receipt as any).candidateId).toBeUndefined();
  });
});
