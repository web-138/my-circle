import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { AuditService } from '../../core/audit.service';
import { PrismaService } from '../../core/prisma.service';
import { SafeguardService } from '../../core/safeguard.service';

export interface CreateCircleDto {
  name: string;
  slug: string;
  type: 'chama' | 'welfare' | 'investment' | 'professional' | 'custom';
  visibility?: 'private' | 'discoverable';
  profileName?: string;
  configJson?: Record<string, unknown>;
}

export interface ProposeConnectionDto {
  targetCircleId: string;
  level: 'discover' | 'follow' | 'connect' | 'partner' | 'collaborate';
}

@Injectable()
export class CircleAndCommunityService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly safeguards: SafeguardService,
    private readonly audit: AuditService,
  ) {}

  async createCircle(actorUserId: string, dto: CreateCircleDto) {
    if (!dto.name?.trim() || !dto.slug?.trim()) {
      throw new BadRequestException('Circle name and slug are required');
    }

    const normalizedSlug = dto.slug.trim().toLowerCase();
    const existing = await this.prisma.circle.findUnique({ where: { slug: normalizedSlug }, select: { id: true } });
    if (existing) {
      throw new ConflictException(`A circle with slug "${normalizedSlug}" already exists`);
    }

    const visibility = this.safeguards.resolveDefaultVisibility(dto.visibility);

    const circle = await this.prisma.circle.create({
      data: {
        name: dto.name.trim(),
        slug: normalizedSlug,
        type: dto.type,
        visibility,
        configJson: (dto.configJson ?? {}) as Prisma.InputJsonValue,
        subscription: { create: { tier: 'free', memberLimit: 25, status: 'active' } },
        roles: {
          create: [
            { name: 'Owner', isCore: true, permissionsJson: ['*'] },
            { name: 'Administrator', isCore: true, permissionsJson: ['circle.manage', 'members.manage'] },
            { name: 'Treasurer', isCore: true, permissionsJson: ['finance.reconcile'] },
            { name: 'Secretary', isCore: true, permissionsJson: ['meetings.manage', 'minutes.finalise'] },
            { name: 'Moderator', isCore: true, permissionsJson: ['discussion.moderate'] },
            { name: 'Member', isCore: true, permissionsJson: ['circle.view'] },
          ],
        },
        memberships: {
          create: {
            userId: actorUserId,
            profileName: dto.profileName?.trim() || 'Founder',
            status: 'active',
          },
        },
      },
      include: { roles: true, memberships: true, subscription: true },
    });

    await this.audit.logAndEmit({
      actorUserId,
      circleId: circle.id,
      action: 'circle.created',
      resourceType: 'circle',
      resourceId: circle.id,
      eventName: 'circle.created',
      metadata: { visibility, type: dto.type },
    });

    return circle;
  }

  async listDiscoverableCircles() {
    // BR-001 / DEC-05: Only discoverable Circles appear; private Circles and internal records stay hidden.
    return this.prisma.circle.findMany({
      where: { visibility: 'discoverable', status: 'active' },
      select: {
        id: true,
        name: true,
        slug: true,
        type: true,
        visibility: true,
        configJson: true,
        createdAt: true,
        _count: { select: { memberships: true } },
      },
      orderBy: { createdAt: 'asc' },
    });
  }

  async getDiscoverableCircleBySlug(slug: string) {
    // BR-001 / DEC-05: Never expose private Circles on public discover endpoint.
    const circle = await this.prisma.circle.findFirst({
      where: { slug, visibility: 'discoverable', status: 'active' },
      select: {
        id: true,
        name: true,
        slug: true,
        type: true,
        visibility: true,
        configJson: true,
        createdAt: true,
        _count: { select: { memberships: true } },
      },
    });
    if (!circle) {
      throw new NotFoundException('Discoverable Circle not found');
    }
    return circle;
  }

  async getCircleForMember(circleId: string) {
    const circle = await this.prisma.circle.findUnique({
      where: { id: circleId },
      include: { subscription: true, roles: true },
    });
    if (!circle) throw new NotFoundException('Circle not found');
    return circle;
  }

  async proposeConnection(actorUserId: string, sourceCircleId: string, dto: ProposeConnectionDto) {
    if (sourceCircleId === dto.targetCircleId) {
      throw new BadRequestException('Cannot connect a Circle to itself');
    }
    const conn = await this.prisma.circleConnection.create({
      data: {
        sourceCircleId,
        targetCircleId: dto.targetCircleId,
        level: dto.level,
        status: 'proposed',
        proposedByUserId: actorUserId,
      },
    });
    await this.audit.logAndEmit({
      actorUserId,
      circleId: sourceCircleId,
      action: 'circle.connection_proposed',
      resourceType: 'circle_connection',
      resourceId: conn.id,
      eventName: 'circle.connection_proposed',
      metadata: { targetCircleId: dto.targetCircleId, level: dto.level },
    });
    return conn;
  }

  async approveConnection(actorUserId: string, circleId: string, connectionId: string) {
    const conn = await this.prisma.circleConnection.findUnique({ where: { id: connectionId } });
    if (!conn || (conn.sourceCircleId !== circleId && conn.targetCircleId !== circleId)) {
      throw new NotFoundException('Connection not found for this Circle');
    }
    const updated = await this.prisma.circleConnection.update({
      where: { id: connectionId },
      data: { status: 'approved', approvedByUserId: actorUserId },
    });
    await this.audit.logAndEmit({
      actorUserId,
      circleId,
      action: 'circle.connection_approved',
      resourceType: 'circle_connection',
      resourceId: updated.id,
      eventName: 'circle.connection_approved',
    });
    return updated;
  }
}
