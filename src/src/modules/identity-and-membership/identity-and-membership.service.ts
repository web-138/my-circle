import { Injectable, NotFoundException } from '@nestjs/common';
import {
  IsArray,
  IsBoolean,
  IsIn,
  IsOptional,
  IsString,
  Matches,
} from 'class-validator';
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

export class UpdateOnboardingDto {
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  interestsJson?: string[];

  @IsOptional()
  @IsIn(['interests', 'profile', 'completed'])
  onboardingStep?: string;

  @IsOptional()
  @IsBoolean()
  onboardingCompleted?: boolean;

  @IsOptional()
  @IsString()
  @Matches(/^\+?[0-9\s-]{7,20}$/, { message: 'Invalid phone number format.' })
  phone?: string | null;

  @IsOptional()
  @IsIn(['en', 'sw'])
  locale?: 'en' | 'sw';

  @IsOptional()
  @IsBoolean()
  discoverable?: boolean;

  @IsOptional()
  @IsString()
  displayName?: string;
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

  async updateOnboarding(userId: string, dto: UpdateOnboardingDto) {
    const data: Record<string, unknown> = {};
    if (Array.isArray(dto.interestsJson)) data.interestsJson = dto.interestsJson;
    if (typeof dto.onboardingStep === 'string') data.onboardingStep = dto.onboardingStep;
    if (typeof dto.onboardingCompleted === 'boolean') data.onboardingCompleted = dto.onboardingCompleted;
    if (dto.phone !== undefined) data.phone = dto.phone;
    if (dto.locale === 'en' || dto.locale === 'sw') data.locale = dto.locale;
    if (typeof dto.discoverable === 'boolean') data.discoverable = dto.discoverable;
    if (typeof dto.displayName === 'string' && dto.displayName.trim()) {
      data.displayName = dto.displayName.trim();
    }

    return this.prisma.user.update({
      where: { id: userId },
      data,
    });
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
