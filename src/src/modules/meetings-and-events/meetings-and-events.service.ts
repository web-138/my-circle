import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { AuditService } from '../../core/audit.service';
import { PrismaService } from '../../core/prisma.service';

@Injectable()
export class MeetingsAndEventsService {
  constructor(private readonly prisma: PrismaService, private readonly audit: AuditService) {}

  async createMinutes(circleId: string, meetingId: string, sections: unknown[]) {
    return this.prisma.meetingMinutes.create({
      data: { circleId, meetingId, stage: 'draft', sectionsJson: sections as object },
    });
  }

  async updateMinutesSections(circleId: string, minutesId: string, sections: unknown[]) {
    const row = await this.prisma.meetingMinutes.findUnique({ where: { id: minutesId } });
    if (!row || row.circleId !== circleId) throw new NotFoundException('Minutes not found');
    if (row.stage === 'locked') {
      throw new ForbiddenException('Minutes are locked and immutable; record a formal amendment instead');
    }
    return this.prisma.meetingMinutes.update({
      where: { id: minutesId },
      data: { sectionsJson: sections as object },
    });
  }

  async transitionMinutes(actorUserId: string, circleId: string, minutesId: string, nextStage: 'reviewed' | 'locked') {
    const row = await this.prisma.meetingMinutes.findUnique({ where: { id: minutesId } });
    if (!row || row.circleId !== circleId) throw new NotFoundException('Minutes not found');
    if (row.stage === 'locked') throw new ForbiddenException('Minutes are already locked');
    if (nextStage === 'locked' && row.stage !== 'reviewed') {
      throw new BadRequestException('Minutes must be reviewed before locking');
    }

    const updated = await this.prisma.meetingMinutes.update({
      where: { id: minutesId },
      data: { stage: nextStage, lockedAt: nextStage === 'locked' ? new Date() : null },
    });
    await this.audit.logAndEmit({
      actorUserId, circleId, action: `governance.minutes_${nextStage}`,
      resourceType: 'meeting_minutes', resourceId: updated.id, eventName: 'governance.minutes_published',
    });
    return updated;
  }

  async dispatchSittingNotice(
    actorUserId: string,
    circleId: string,
    dto: { meetingId: string; noticeType: string; channel: string; language: 'en' | 'sw'; daysBeforeSitting: number; previewText: string },
  ) {
    const activeConstitution = await this.prisma.constitutionVersion.findFirst({
      where: { circleId, status: 'adopted' },
      orderBy: { version: 'desc' },
    });
    const requiredDays = activeConstitution?.noticeDays ?? 14;
    if (dto.daysBeforeSitting < requiredDays) {
      throw new BadRequestException(`Notice window (${dto.daysBeforeSitting}d) is shorter than active constitution requirement (${requiredDays}d)`);
    }

    return this.prisma.dispatchedSittingNotice.create({
      data: { ...dto, circleId, dispatchedBy: actorUserId },
    });
  }
}
