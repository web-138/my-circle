import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { AuditService } from '../../core/audit.service';
import { PLATFORM_STAFF_ROLES, PlatformStaffRole } from '../../core/platform-admin.guard';
import { PrismaService } from '../../core/prisma.service';

export interface UpdateCircleStatusDto {
  status: 'active' | 'suspended' | 'archived';
  reason: string;
}

export interface UpdateSubscriptionDto {
  tier: 'free' | 'plus' | 'pro' | 'enterprise';
  memberLimit: number;
  status: 'active' | 'past_due' | 'cancelled';
  reason?: string;
}

export interface AssignStaffRoleDto {
  platformRole: PlatformStaffRole | null;
  staffPermissions?: string[];
  reason?: string;
}

export interface ReviewVerificationDto {
  decision: 'approved' | 'rejected' | 'resubmission_requested';
  note?: string;
}

export interface TransitionTicketDto {
  status: 'open' | 'in_progress' | 'escalated' | 'resolved' | 'closed';
  priority?: 'low' | 'normal' | 'high' | 'urgent';
  assignedTo?: string;
  note?: string;
}

export interface CreateTicketDto {
  category: string;
  priority?: 'low' | 'normal' | 'high' | 'urgent';
  circleId?: string;
  subject?: string;
  description?: string;
}

export interface UpdateUserStatusDto {
  status: 'active' | 'suspended' | 'locked';
  reason: string;
}

@Injectable()
export class PlatformAdministrationService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async getOverview() {
    const [
      totalUsers,
      staffCount,
      totalCircles,
      activeCircles,
      suspendedCircles,
      archivedCircles,
      pendingVerifications,
      openTickets,
      pendingOutbox,
      failedOutbox,
      subscriptions,
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.user.count({ where: { platformRole: { not: null } } }),
      this.prisma.circle.count(),
      this.prisma.circle.count({ where: { status: 'active' } }),
      this.prisma.circle.count({ where: { status: 'suspended' } }),
      this.prisma.circle.count({ where: { status: 'archived' } }),
      this.prisma.verificationRequest.count({ where: { status: 'pending' } }),
      this.prisma.supportTicket.count({ where: { status: { in: ['open', 'in_progress'] } } }),
      this.prisma.outboxEvent.count({ where: { status: 'pending' } }),
      this.prisma.outboxEvent.count({ where: { status: 'failed' } }),
      this.prisma.subscription.groupBy({ by: ['tier'], _count: { tier: true } }),
    ]);

    return {
      users: { total: totalUsers, staff: staffCount },
      circles: {
        total: totalCircles,
        active: activeCircles,
        suspended: suspendedCircles,
        archived: archivedCircles,
      },
      queues: {
        pendingVerifications,
        openTickets,
        pendingOutbox,
        failedOutbox,
      },
      subscriptionsByTier: subscriptions.map((s) => ({ tier: s.tier, count: s._count.tier })),
      complianceGates: {
        dpa2019Boundary: 'non_custodial_verified',
        cbkPaymentGate: 'OQ-013_pending_legal_signoff',
      },
    };
  }

  async listCirclesMetadata() {
    // BR-002 / DEC-08: Returns Circle metadata & subscription only — never private rosters, balances, or welfare cases.
    return this.prisma.circle.findMany({
      select: {
        id: true,
        name: true,
        slug: true,
        type: true,
        visibility: true,
        status: true,
        createdAt: true,
        subscription: { select: { tier: true, memberLimit: true, status: true, updatedAt: true } },
        _count: { select: { memberships: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateCircleStatus(actorUserId: string, circleId: string, dto: UpdateCircleStatusDto) {
    if (!dto.reason?.trim()) {
      throw new BadRequestException('Policy enforcement reason is required (DEC-47)');
    }
    const existing = await this.prisma.circle.findUnique({ where: { id: circleId } });
    if (!existing) throw new NotFoundException('Circle not found');

    const updated = await this.prisma.circle.update({
      where: { id: circleId },
      data: { status: dto.status },
      select: { id: true, name: true, slug: true, status: true, visibility: true },
    });

    await this.audit.logAndEmit({
      actorUserId,
      circleId,
      action: 'admin.circle_status_updated',
      resourceType: 'circle',
      resourceId: circleId,
      eventName: 'admin.policy_enforced',
      metadata: { previousStatus: existing.status, nextStatus: dto.status, reason: dto.reason.trim() },
    });

    return updated;
  }

  async updateCircleSubscription(actorUserId: string, circleId: string, dto: UpdateSubscriptionDto) {
    const existing = await this.prisma.circle.findUnique({
      where: { id: circleId },
      include: { _count: { select: { memberships: true } }, subscription: true },
    });
    if (!existing) throw new NotFoundException('Circle not found');
    if (!Number.isFinite(dto.memberLimit) || dto.memberLimit < existing._count.memberships || dto.memberLimit < 1) {
      throw new BadRequestException(
        `memberLimit must be at least current membership count (${existing._count.memberships})`,
      );
    }

    const sub = await this.prisma.subscription.upsert({
      where: { circleId },
      update: { tier: dto.tier, memberLimit: dto.memberLimit, status: dto.status },
      create: { circleId, tier: dto.tier, memberLimit: dto.memberLimit, status: dto.status },
    });

    await this.audit.logAndEmit({
      actorUserId,
      circleId,
      action: 'admin.subscription_updated',
      resourceType: 'subscription',
      resourceId: sub.id,
      eventName: 'admin.policy_enforced',
      metadata: {
        before: existing.subscription ? { tier: existing.subscription.tier, memberLimit: existing.subscription.memberLimit, status: existing.subscription.status } : null,
        after: { tier: dto.tier, memberLimit: dto.memberLimit, status: dto.status },
        reason: dto.reason ?? null,
      },
    });

    return sub;
  }

  async listUsers() {
    return this.prisma.user.findMany({
      select: {
        id: true,
        displayName: true,
        email: true,
        phone: true,
        firebaseUid: true,
        locale: true,
        discoverable: true,
        passkeyEnrolled: true,
        platformRole: true,
        staffPermissions: true,
        createdAt: true,
        _count: { select: { memberships: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async assignStaffRole(actorUserId: string, targetUserId: string, dto: AssignStaffRoleDto) {
    if (dto.platformRole !== null && !PLATFORM_STAFF_ROLES.includes(dto.platformRole)) {
      throw new BadRequestException(`Invalid platformRole. Allowed: ${PLATFORM_STAFF_ROLES.join(', ')}`);
    }
    if (actorUserId === targetUserId) {
      throw new ForbiddenException('Staff cannot modify their own platform role');
    }

    const target = await this.prisma.user.findUnique({ where: { id: targetUserId } });
    if (!target) throw new NotFoundException('User not found');
    if (target.platformRole) {
      const actor = await this.prisma.user.findUnique({ where: { id: actorUserId }, select: { platformRole: true } });
      if (actor?.platformRole !== 'super_admin') {
        throw new ForbiddenException('Only super_admin can moderate platform staff accounts');
      }
    }

    if (target.platformRole === 'super_admin' && dto.platformRole !== 'super_admin') {
      const superAdminCount = await this.prisma.user.count({ where: { platformRole: 'super_admin' } });
      if (superAdminCount <= 1) {
        throw new ForbiddenException('Cannot remove or demote the last super_admin');
      }
    }

    const updated = await this.prisma.user.update({
      where: { id: targetUserId },
      data: {
        platformRole: dto.platformRole,
        staffPermissions: dto.platformRole ? (dto.staffPermissions ?? []) : [],
      },
      select: { id: true, displayName: true, email: true, platformRole: true, staffPermissions: true },
    });

    const isGrant = Boolean(dto.platformRole);
    await this.audit.logAndEmit({
      actorUserId,
      action: isGrant ? 'admin.staff_role_granted' : 'admin.staff_role_revoked',
      resourceType: 'user',
      resourceId: targetUserId,
      eventName: isGrant ? 'admin.staff_access_granted' : 'admin.staff_role_revoked',
      metadata: {
        before: { platformRole: target.platformRole, staffPermissions: target.staffPermissions },
        after: { platformRole: dto.platformRole, staffPermissions: updated.staffPermissions },
        reason: dto.reason ?? null,
      },
    });

    return updated;
  }

  async listVerifications(status?: string) {
    return this.prisma.verificationRequest.findMany({
      where: status ? { status } : undefined,
      include: {
        user: { select: { id: true, displayName: true, email: true, phone: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async reviewVerification(actorUserId: string, requestId: string, dto: ReviewVerificationDto) {
    const reqRecord = await this.prisma.verificationRequest.findUnique({ where: { id: requestId } });
    if (!reqRecord) throw new NotFoundException('Verification request not found');
    if (reqRecord.userId === actorUserId) {
      throw new ForbiddenException('Staff cannot review their own verification request');
    }
    if (reqRecord.status === 'approved' || reqRecord.status === 'rejected') {
      throw new BadRequestException(`Verification request is already ${reqRecord.status} and cannot be overwritten`);
    }

    const updated = await this.prisma.verificationRequest.update({
      where: { id: requestId },
      data: {
        status: dto.decision,
        reviewedByUserId: actorUserId,
      },
      include: {
        user: { select: { id: true, displayName: true, email: true } },
      },
    });

    await this.audit.logAndEmit({
      actorUserId,
      action: 'admin.verification_reviewed',
      resourceType: 'verification_request',
      resourceId: requestId,
      eventName: 'admin.policy_enforced',
      metadata: { decision: dto.decision, tier: reqRecord.tier, note: dto.note ?? null },
    });

    return updated;
  }

  async listTickets(status?: string) {
    return this.prisma.supportTicket.findMany({
      where: status ? { status } : undefined,
      orderBy: { createdAt: 'desc' },
    });
  }

  async transitionTicket(actorUserId: string, ticketId: string, dto: TransitionTicketDto) {
    const existing = await this.prisma.supportTicket.findUnique({ where: { id: ticketId } });
    if (!existing) throw new NotFoundException('Support ticket not found');
    if (existing.status === 'closed') {
      throw new BadRequestException('Closed tickets cannot be reopened or transitioned');
    }

    const updated = await this.prisma.supportTicket.update({
      where: { id: ticketId },
      data: {
        status: dto.status,
        ...(dto.priority ? { priority: dto.priority } : {}),
      },
    });

    await this.audit.logAndEmit({
      actorUserId,
      circleId: existing.circleId ?? undefined,
      action: 'admin.support_ticket_updated',
      resourceType: 'support_ticket',
      resourceId: ticketId,
      eventName: 'admin.policy_enforced',
      metadata: {
        previousStatus: existing.status,
        nextStatus: dto.status,
        priority: updated.priority,
        assignedTo: dto.assignedTo ?? null,
        note: dto.note ?? null,
      },
    });

    return updated;
  }

  async createTicket(actorUserId: string, dto: CreateTicketDto) {
    if (!dto.category?.trim()) {
      throw new BadRequestException('Ticket category is required');
    }
    const created = await this.prisma.supportTicket.create({
      data: {
        userId: actorUserId,
        circleId: dto.circleId ?? null,
        category: dto.category.trim(),
        priority: dto.priority ?? 'normal',
        status: 'open',
      },
    });
    await this.audit.logAndEmit({
      actorUserId,
      circleId: dto.circleId,
      action: 'admin.support_ticket_created',
      resourceType: 'support_ticket',
      resourceId: created.id,
      eventName: 'admin.policy_enforced',
      metadata: { subject: dto.subject ?? dto.category, description: dto.description ?? null, priority: created.priority },
    });
    return created;
  }

  async addTicketNote(actorUserId: string, ticketId: string, note: string) {
    if (!note?.trim()) throw new BadRequestException('Triage note is required');
    const existing = await this.prisma.supportTicket.findUnique({ where: { id: ticketId } });
    if (!existing) throw new NotFoundException('Support ticket not found');

    await this.audit.logAndEmit({
      actorUserId,
      circleId: existing.circleId ?? undefined,
      action: 'admin.support_ticket_noted',
      resourceType: 'support_ticket',
      resourceId: ticketId,
      eventName: 'admin.policy_enforced',
      metadata: { note: note.trim() },
    });
    return { id: ticketId, noted: true };
  }

  async updateUserStatus(actorUserId: string, targetUserId: string, dto: UpdateUserStatusDto) {
    if (!dto.reason?.trim()) throw new BadRequestException('Moderation reason is required (DEC-47)');
    if (actorUserId === targetUserId && dto.status !== 'active') {
      throw new ForbiddenException('Staff cannot suspend or lock their own account');
    }
    const target = await this.prisma.user.findUnique({ where: { id: targetUserId } });
    if (!target) throw new NotFoundException('User not found');
    if (target.platformRole) {
      const actor = await this.prisma.user.findUnique({ where: { id: actorUserId }, select: { platformRole: true } });
      if (actor?.platformRole !== 'super_admin') {
        throw new ForbiddenException('Only super_admin can moderate platform staff accounts');
      }
    }

    await this.audit.logAndEmit({
      actorUserId,
      action: 'admin.user_status_updated',
      resourceType: 'user',
      resourceId: targetUserId,
      eventName: 'admin.policy_enforced',
      metadata: { status: dto.status, reason: dto.reason.trim() },
    });
    return { id: targetUserId, status: dto.status };
  }

  async retryOutboxEvent(actorUserId: string, eventId: string) {
    const ev = await this.prisma.outboxEvent.findUnique({ where: { id: eventId } });
    if (!ev) throw new NotFoundException('Outbox event not found');

    const updated = await this.prisma.outboxEvent.update({
      where: { id: eventId },
      data: { status: 'dispatched' },
    });
    await this.audit.logAndEmit({
      actorUserId,
      action: 'admin.outbox_retried',
      resourceType: 'outbox_event',
      resourceId: eventId,
      eventName: 'admin.policy_enforced',
      metadata: { eventName: ev.eventName },
    });
    return updated;
  }

  async listAuditLogs(limit = 50) {
    return this.prisma.auditLog.findMany({
      take: Math.min(Math.max(limit, 1), 200),
      orderBy: { createdAt: 'desc' },
    });
  }

  async listOutboxEvents(limit = 50) {
    return this.prisma.outboxEvent.findMany({
      take: Math.min(Math.max(limit, 1), 200),
      orderBy: { createdAt: 'desc' },
    });
  }
}
