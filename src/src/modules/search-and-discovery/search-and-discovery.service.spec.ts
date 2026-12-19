import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { SearchAndDiscoveryService } from './search-and-discovery.service';

const createDto = {
  circleId: '00000000-0000-4000-8000-000000000001',
  type: 'reel' as const,
  title: 'Field update',
  summary: 'A public project update',
  region: 'Nairobi',
  mediaUrl: 'https://media.example/reel.mp4',
  durationSec: 30,
};

describe('SearchAndDiscoveryService', () => {
  it('only queries discoverable circles, public opportunities and published public-circle content', async () => {
    const prisma = {
      circle: { findMany: jest.fn().mockResolvedValue([]) },
      opportunity: { findMany: jest.fn().mockResolvedValue([]) },
      discoverContent: { findMany: jest.fn().mockResolvedValue([]) },
    };
    const service = new SearchAndDiscoveryService(prisma as any);

    await service.list('harvest');

    expect(prisma.circle.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ visibility: 'discoverable', status: 'active' }),
      }),
    );
    expect(prisma.opportunity.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ audience: 'public', status: 'published' }),
      }),
    );
    expect(prisma.discoverContent.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          status: 'published',
          circle: { visibility: 'discoverable', status: 'active' },
        }),
      }),
    );
  });

  it('rejects unsupported feed types and limits', async () => {
    const service = new SearchAndDiscoveryService({} as any);

    await expect(service.list(undefined, 'private')).rejects.toThrow(BadRequestException);
    await expect(service.list(undefined, undefined, '101')).rejects.toThrow(BadRequestException);
  });

  it('rejects publishing into a private circle', async () => {
    const prisma = {
      circle: {
        findUnique: jest.fn().mockResolvedValue({
          id: createDto.circleId,
          visibility: 'private',
          status: 'active',
        }),
      },
      circleMembership: { findUnique: jest.fn() },
      discoverContent: { create: jest.fn() },
    };
    const service = new SearchAndDiscoveryService(prisma as any);

    await expect(service.create('user-1', createDto)).rejects.toThrow(ForbiddenException);
    expect(prisma.circleMembership.findUnique).not.toHaveBeenCalled();
    expect(prisma.discoverContent.create).not.toHaveBeenCalled();
  });

  it('requires an active moderator permission before publishing', async () => {
    const prisma = {
      circle: {
        findUnique: jest.fn().mockResolvedValue({
          id: createDto.circleId,
          visibility: 'discoverable',
          status: 'active',
        }),
      },
      circleMembership: {
        findUnique: jest.fn().mockResolvedValue({
          status: 'active',
          roles: [{ role: { permissionsJson: ['circle.view'] } }],
        }),
      },
      discoverContent: { create: jest.fn() },
    };
    const service = new SearchAndDiscoveryService(prisma as any);

    await expect(service.create('user-1', createDto)).rejects.toThrow(ForbiddenException);
    expect(prisma.discoverContent.create).not.toHaveBeenCalled();
  });

  it('creates a public Reel only for an active circle moderator', async () => {
    const prisma = {
      circle: {
        findUnique: jest.fn().mockResolvedValue({
          id: createDto.circleId,
          visibility: 'discoverable',
          status: 'active',
        }),
      },
      circleMembership: {
        findUnique: jest.fn().mockResolvedValue({
          status: 'active',
          roles: [{ role: { permissionsJson: ['discussion.moderate'] } }],
        }),
      },
      discoverContent: {
        create: jest.fn().mockResolvedValue({
          id: 'content-1',
          type: 'reel',
          title: createDto.title,
          subtitle: null,
          summary: createDto.summary,
          categoryLabel: 'Community Reel',
          tags: [],
          region: createDto.region,
          mediaUrl: createDto.mediaUrl,
          durationSec: createDto.durationSec,
          createdAt: new Date('2026-01-01T00:00:00.000Z'),
          circle: { name: 'Public Circle' },
        }),
      },
    };
    const service = new SearchAndDiscoveryService(prisma as any);

    const item = await service.create('user-1', createDto);

    expect(item).toMatchObject({
      id: 'content-1',
      type: 'reel',
      videoUrl: createDto.mediaUrl,
      durationSec: 30,
    });
    expect(prisma.discoverContent.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ authorUserId: 'user-1', status: 'published' }),
      }),
    );
  });

  it('rejects credential-bearing Reel URLs and Reel fields on announcements', async () => {
    const service = new SearchAndDiscoveryService({} as any);

    await expect(
      service.create('user-1', { ...createDto, mediaUrl: 'https://user:pass@media.example/reel.mp4' }),
    ).rejects.toThrow(BadRequestException);
    await expect(
      service.create('user-1', { ...createDto, type: 'announcement' }),
    ).rejects.toThrow(BadRequestException);
  });
});
