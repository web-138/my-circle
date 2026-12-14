import { Body, Controller, Get, Param, Post, Req, UseGuards } from '@nestjs/common';
import { AuditService } from '../../core/audit.service';
import { AuthGuard } from '../../core/auth.guard';
import { CircleIsolationGuard } from '../../core/circle-isolation.guard';
import { PrismaService } from '../../core/prisma.service';

@Controller('circles/:circleId/announcements')
export class CommunicationController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  @Get('health')
  health() {
    return { module: 'communication', status: 'ok' };
  }

  @UseGuards(AuthGuard, CircleIsolationGuard)
  @Get()
  listAnnouncements(@Param('circleId') circleId: string) {
    return this.prisma.announcement.findMany({
      where: { circleId },
      orderBy: { createdAt: 'desc' },
    });
  }

  @UseGuards(AuthGuard, CircleIsolationGuard)
  @Post()
  async postAnnouncement(
    @Req() req: any,
    @Param('circleId') circleId: string,
    @Body() body: { title: string; body: string },
  ) {
    const item = await this.prisma.announcement.create({
      data: {
        circleId,
        authorUserId: req.user.id,
        title: body.title,
        body: body.body,
      },
    });
    await this.audit.logAndEmit({
      actorUserId: req.user.id,
      circleId,
      action: 'communication.announcement_posted',
      resourceType: 'announcement',
      resourceId: item.id,
      eventName: 'communication.announcement_posted',
    });
    return item;
  }
}
