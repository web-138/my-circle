import { BadRequestException, ConflictException } from '@nestjs/common';
import { SafeguardService } from '../../core/safeguard.service';
import { CircleAndCommunityService } from './circle-and-community.service';

describe('CircleAndCommunityService', () => {
  const mockPrisma = {
    circle: {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
    },
    circleConnection: {
      create: jest.fn(),
    },
  } as any;
  const mockAudit = { logAndEmit: jest.fn() } as any;
  const service = new CircleAndCommunityService(mockPrisma, new SafeguardService(), mockAudit);

  beforeEach(() => jest.clearAllMocks());

  it('defaults newly created Circles to private (BR-001)', async () => {
    mockPrisma.circle.findUnique.mockResolvedValue(null);
    mockPrisma.circle.create.mockResolvedValue({ id: 'c1', visibility: 'private' });
    await service.createCircle('u1', { name: 'Kilimani Chama', slug: 'kilimani-chama', type: 'chama' });
    expect(mockPrisma.circle.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ visibility: 'private' }),
      }),
    );
    expect(mockAudit.logAndEmit).toHaveBeenCalledWith(
      expect.objectContaining({ eventName: 'circle.created', circleId: 'c1' }),
    );
  });

  it('rejects duplicate circle slug with ConflictException', async () => {
    mockPrisma.circle.findUnique.mockResolvedValue({ id: 'existing-1' });
    await expect(
      service.createCircle('u1', { name: 'Kilimani Chama', slug: 'kilimani-chama', type: 'chama' }),
    ).rejects.toThrow(ConflictException);
  });

  it('prevents connecting a Circle to itself', async () => {
    await expect(
      service.proposeConnection('u1', 'c1', { targetCircleId: 'c1', level: 'partner' }),
    ).rejects.toThrow(BadRequestException);
  });
});
