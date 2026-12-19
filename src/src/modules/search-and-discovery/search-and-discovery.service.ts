import {
  BadRequestException,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../core/prisma.service';
import { CreateDiscoverContentDto } from './search-and-discovery.dto';

const feedTypes = ['community', 'opportunity', 'reel', 'announcement'] as const;
type FeedType = (typeof feedTypes)[number];

export interface SearchFeedItem {
  id: string;
  type: FeedType;
  title: string;
  subtitle: string;
  summary: string;
  categoryLabel: string;
  tags: string[];
  region: string;
  createdAt: string;
  durationSec?: number;
  videoUrl?: string;
}

@Injectable()
export class SearchAndDiscoveryService {
  constructor(private readonly prisma: PrismaService) {}

  async list(query?: string, type?: string, requestedLimit?: string) {
    const selectedType = feedTypes.find((feedType) => feedType === type);
    if (type && !selectedType) {
      throw new BadRequestException('Unsupported feed type');
    }

    const parsedLimit = requestedLimit === undefined ? 30 : Number(requestedLimit);
    if (!Number.isInteger(parsedLimit) || parsedLimit < 1 || parsedLimit > 100) {
      throw new BadRequestException('Limit must be an integer between 1 and 100');
    }

    const search = query?.trim();
    const contains = search
      ? { contains: search, mode: Prisma.QueryMode.insensitive }
      : undefined;
    const [circles, opportunities, contents] = await Promise.all([
      type && type !== 'community'
        ? []
        : this.prisma.circle.findMany({
            where: {
              visibility: 'discoverable',
              status: 'active',
              ...(contains
                ? { OR: [{ name: contains }, { slug: contains }, { type: contains }] }
                : {}),
            },
            select: { id: true, name: true, type: true, configJson: true, createdAt: true },
            orderBy: { createdAt: 'desc' },
            take: parsedLimit,
          }),
      type && type !== 'opportunity'
        ? []
        : this.prisma.opportunity.findMany({
            where: {
              status: 'published',
              audience: 'public',
              ...(contains ? { title: contains } : {}),
            },
            select: { id: true, title: true, createdAt: true },
            orderBy: { createdAt: 'desc' },
            take: parsedLimit,
          }),
      type && type !== 'reel' && type !== 'announcement'
        ? []
        : this.prisma.discoverContent.findMany({
            where: {
              status: 'published',
              ...(selectedType === 'reel' || selectedType === 'announcement'
                ? { type: selectedType }
                : {}),
              ...(contains
                ? { OR: [{ title: contains }, { summary: contains }, { categoryLabel: contains }] }
                : {}),
              circle: { visibility: 'discoverable', status: 'active' },
            },
            select: {
              id: true,
              type: true,
              title: true,
              subtitle: true,
              summary: true,
              categoryLabel: true,
              tags: true,
              region: true,
              mediaUrl: true,
              durationSec: true,
              createdAt: true,
              circle: { select: { name: true } },
            },
            orderBy: { createdAt: 'desc' },
            take: parsedLimit,
          }),
    ]);

    const items: SearchFeedItem[] = [
      ...circles.map((circle) => ({
        id: `circle:${circle.id}`,
        type: 'community' as const,
        title: circle.name,
        subtitle: circle.type,
        summary: this.publicDescription(circle.configJson, circle.name),
        categoryLabel: 'Community',
        tags: [],
        region: this.publicRegion(circle.configJson),
        createdAt: circle.createdAt.toISOString(),
      })),
      ...opportunities.map((opportunity) => ({
        id: `opportunity:${opportunity.id}`,
        type: 'opportunity' as const,
        title: opportunity.title,
        subtitle: 'Public opportunity',
        summary: opportunity.title,
        categoryLabel: 'Opportunity',
        tags: [],
        region: 'Kenya-wide',
        createdAt: opportunity.createdAt.toISOString(),
      })),
      ...contents.map((content) => ({
        id: content.id,
        type: content.type,
        title: content.title,
        subtitle: content.subtitle ?? content.circle.name,
        summary: content.summary,
        categoryLabel: content.categoryLabel,
        tags: this.stringTags(content.tags),
        region: content.region,
        ...(content.type === 'reel' && content.mediaUrl
          ? { videoUrl: content.mediaUrl, durationSec: content.durationSec ?? undefined }
          : {}),
        createdAt: content.createdAt.toISOString(),
      })),
    ];

    return items
      .sort((left, right) => right.createdAt.localeCompare(left.createdAt))
      .slice(0, parsedLimit);
  }

  async create(userId: string, dto: CreateDiscoverContentDto) {
    if (dto.type === 'reel' && (!dto.mediaUrl || dto.durationSec === undefined)) {
      throw new BadRequestException('Reels require an HTTPS media URL and a duration');
    }
    if (dto.type === 'announcement' && (dto.mediaUrl || dto.durationSec !== undefined)) {
      throw new BadRequestException('Announcements cannot include Reel media or duration');
    }
    if (dto.mediaUrl) {
      const mediaUrl = new URL(dto.mediaUrl);
      if (mediaUrl.username || mediaUrl.password) {
        throw new BadRequestException('Media URLs cannot contain credentials');
      }
    }

    const circle = await this.prisma.circle.findUnique({
      where: { id: dto.circleId },
      select: { id: true, visibility: true, status: true },
    });
    if (!circle || circle.visibility !== 'discoverable' || circle.status !== 'active') {
      throw new ForbiddenException('Content can only be published to active discoverable circles');
    }

    const membership = await this.prisma.circleMembership.findUnique({
      where: { circleId_userId: { circleId: dto.circleId, userId } },
      select: {
        status: true,
        roles: { select: { role: { select: { permissionsJson: true } } } },
      },
    });
    if (!membership || membership.status !== 'active' || !this.canPublish(membership.roles)) {
      throw new ForbiddenException('An active circle content-moderation role is required');
    }

    const content = await this.prisma.discoverContent.create({
      data: {
        circleId: dto.circleId,
        authorUserId: userId,
        type: dto.type,
        title: dto.title.trim(),
        subtitle: dto.subtitle?.trim(),
        summary: dto.summary.trim(),
        categoryLabel: dto.categoryLabel?.trim() || (dto.type === 'reel' ? 'Community Reel' : 'Announcement'),
        tags: dto.tags ?? [],
        region: dto.region.trim(),
        mediaUrl: dto.type === 'reel' ? dto.mediaUrl : null,
        durationSec: dto.type === 'reel' ? dto.durationSec : null,
        status: 'published',
      },
      select: {
        id: true,
        type: true,
        title: true,
        subtitle: true,
        summary: true,
        categoryLabel: true,
        tags: true,
        region: true,
        mediaUrl: true,
        durationSec: true,
        createdAt: true,
        circle: { select: { name: true } },
      },
    });

    return {
      id: content.id,
      type: content.type,
      title: content.title,
      subtitle: content.subtitle ?? content.circle.name,
      summary: content.summary,
      categoryLabel: content.categoryLabel,
      tags: this.stringTags(content.tags),
      region: content.region,
      ...(content.type === 'reel' && content.mediaUrl
        ? { videoUrl: content.mediaUrl, durationSec: content.durationSec ?? undefined }
        : {}),
      createdAt: content.createdAt.toISOString(),
    };
  }

  private canPublish(
    roles: Array<{ role: { permissionsJson: Prisma.JsonValue } }>,
  ) {
    return roles.some(({ role }) => {
      if (!Array.isArray(role.permissionsJson)) return false;
      return role.permissionsJson.some(
        (permission) =>
          typeof permission === 'string' &&
          ['*', 'discussion.moderate', 'circle.manage', 'content.publish'].includes(permission),
      );
    });
  }

  private stringTags(tags: Prisma.JsonValue): string[] {
    return Array.isArray(tags) ? tags.filter((tag): tag is string => typeof tag === 'string') : [];
  }

  private publicDescription(config: Prisma.JsonValue, circleName: string) {
    if (!config || Array.isArray(config) || typeof config !== 'object') {
      return `Join the ${circleName} community.`;
    }
    const description = config.description;
    return typeof description === 'string' && description.trim()
      ? description.trim()
      : `Join the ${circleName} community.`;
  }

  private publicRegion(config: Prisma.JsonValue) {
    if (!config || Array.isArray(config) || typeof config !== 'object') {
      return 'Kenya-wide';
    }
    const region = config.region;
    return typeof region === 'string' && region.trim() ? region.trim() : 'Kenya-wide';
  }
}
