import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { AuditService } from '../../core/audit.service';
import { PrismaService } from '../../core/prisma.service';

export interface IssueInviteDto {
  assignedRole: string;
  ttlHours?: number;
}

@Injectable()
export class CircleLifecycleService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async listInvites(circleId: string) {
    return this.prisma.invitation.findMany({
      where: { circleId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async revokeInvite(actorUserId: string, circleId: string, inviteId: string) {
    const invite = await this.prisma.invitation.findFirst({ where: { id: inviteId, circleId } });
    if (!invite) throw new NotFoundException('Invitation not found');
    const updated = await this.prisma.invitation.update({
      where: { id: inviteId },
      data: { status: 'revoked' },
    });
    await this.audit.logAndEmit({
      actorUserId,
      circleId,
      action: 'membership.invite_revoked',
      resourceType: 'invitation',
      resourceId: inviteId,
      eventName: 'membership.invite_revoked',
    });
    return updated;
  }

  async issueInvite(actorUserId: string, circleId: string, dto: IssueInviteDto) {
    const ttlHours = dto.ttlHours ?? 72;
    const expiresAt = new Date(Date.now() + ttlHours * 3600_000);
    const invite = await this.prisma.invitation.create({
      data: {
        circleId,
        code: `INV-${randomUUID().slice(0, 8).toUpperCase()}`,
        assignedRole: dto.assignedRole || 'Member',
        issuedByUserId: actorUserId,
        status: 'active',
        expiresAt,
      },
    });
    await this.audit.logAndEmit({
      actorUserId,
      circleId,
      action: 'membership.invite_issued',
      resourceType: 'invitation',
      resourceId: invite.id,
      eventName: 'membership.invite_issued',
    });
    return invite;
  }

  async redeemInvite(actorUserId: string, code: string, profileName?: string) {
    const invite = await this.prisma.invitation.findUnique({ where: { code } });
    if (!invite) throw new NotFoundException('Invitation not found');
    if (invite.status !== 'active') throw new BadRequestException(`Invitation is ${invite.status}`);
    if (invite.expiresAt.getTime() < Date.now()) {
      await this.prisma.invitation.update({ where: { id: invite.id }, data: { status: 'expired' } });
      throw new BadRequestException('Invitation has expired');
    }

    const existing = await this.prisma.circleMembership.findUnique({
      where: { circleId_userId: { circleId: invite.circleId, userId: actorUserId } },
    });
    if (existing && existing.status === 'active') {
      throw new ConflictException('User is already an active member of this Circle');
    }

    const [membership] = await this.prisma.$transaction([
      this.prisma.circleMembership.create({
        data: {
          circleId: invite.circleId,
          userId: actorUserId,
          profileName: profileName?.trim() || 'Member',
          status: 'active',
        },
      }),
      this.prisma.invitation.update({
        where: { id: invite.id },
        data: { status: 'redeemed', redeemedByUserId: actorUserId },
      }),
    ]);

    await this.audit.logAndEmit({
      actorUserId,
      circleId: invite.circleId,
      action: 'membership.approved',
      resourceType: 'circle_membership',
      resourceId: membership.id,
      eventName: 'membership.approved',
      metadata: { viaInvite: invite.id, assignedRole: invite.assignedRole },
    });

    return membership;
  }

  async archiveCircle(actorUserId: string, circleId: string) {
    const updated = await this.prisma.circle.update({
      where: { id: circleId },
      data: { status: 'archived' },
    });
    await this.audit.logAndEmit({
      actorUserId,
      circleId,
      action: 'circle.archived',
      resourceType: 'circle',
      resourceId: circleId,
      eventName: 'circle.archived',
    });
    return updated;
  }
}
