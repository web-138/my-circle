import { Injectable, NotFoundException } from '@nestjs/common';
import { AuditService } from '../../core/audit.service';
import { PrismaService } from '../../core/prisma.service';

export interface UpsertUserDto {
  firebaseUid: string;
  displayName: string;
  email?: string;
  phone?: string;
  locale?: 'en' | 'sw';
  discoverable?: boolean;
}

@Injectable()
export class IdentityAndMembershipService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async getMe(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        memberships: {
          include: {
            circle: {
              select: { id: true, name: true, slug: true, type: true, visibility: true, configJson: true },
            },
            roles: {
              include: {
                role: { select: { id: true, name: true, permissionsJson: true } },
              },
            },
          },
        },
      },
    });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async upsertUser(dto: UpsertUserDto) {
    return this.prisma.user.upsert({
      where: { firebaseUid: dto.firebaseUid },
      update: {
        displayName: dto.displayName,
        email: dto.email,
        phone: dto.phone,
        locale: dto.locale ?? 'en',
        discoverable: dto.discoverable ?? false,
      },
      create: {
        firebaseUid: dto.firebaseUid,
        displayName: dto.displayName,
        email: dto.email,
        phone: dto.phone,
        locale: dto.locale ?? 'en',
        discoverable: false, // DEC-09: discovery disabled by default
      },
    });
  }

  async listCircleMembers(circleId: string) {
    // BR-002 / DEC-08: Returns Circle-specific profiles only, never exposing membership in other Circles.
    return this.prisma.circleMembership.findMany({
      where: { circleId, status: 'active' },
      select: {
        id: true,
        profileName: true,
        status: true,
        joinedAt: true,
        roles: { include: { role: { select: { id: true, name: true, permissionsJson: true } } } },
      },
    });
  }

  async assignRole(actorUserId: string, circleId: string, membershipId: string, roleId: string) {
    const link = await this.prisma.membershipRole.create({
      data: { membershipId, roleId },
    });
    await this.audit.logAndEmit({
      actorUserId,
      circleId,
      action: 'membership.role_assigned',
      resourceType: 'membership_role',
      resourceId: `${membershipId}:${roleId}`,
      eventName: 'membership.role_assigned',
    });
    return link;
  }
}
