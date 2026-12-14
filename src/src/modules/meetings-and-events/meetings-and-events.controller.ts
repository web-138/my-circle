import { Body, Controller, Get, Param, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../../core/auth.guard';
import { CircleIsolationGuard } from '../../core/circle-isolation.guard';
import { PrismaService } from '../../core/prisma.service';
import { MeetingsAndEventsService } from './meetings-and-events.service';

@Controller('circles/:circleId/meetings')
export class MeetingsAndEventsController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly service: MeetingsAndEventsService,
  ) {}

  @Get('health')
  health() { return { module: 'meetings-and-events', status: 'ok' }; }

  @UseGuards(AuthGuard, CircleIsolationGuard)
  @Get()
  list(@Param('circleId') circleId: string) {
    return this.prisma.meeting.findMany({ where: { circleId }, orderBy: { scheduledAt: 'desc' } });
  }

  @UseGuards(AuthGuard, CircleIsolationGuard)
  @Post()
  schedule(
    @Param('circleId') circleId: string,
    @Body() body: { title: string; scheduledAt: string },
  ) {
    return this.prisma.meeting.create({
      data: {
        circleId,
        title: body.title,
        scheduledAt: new Date(body.scheduledAt),
        status: 'scheduled',
      },
    });
  }

  @UseGuards(AuthGuard, CircleIsolationGuard)
  @Patch(':meetingId/status')
  updateStatus(
    @Param('circleId') circleId: string,
    @Param('meetingId') meetingId: string,
    @Body() body: { status: string },
  ) {
    return this.prisma.meeting.updateMany({
      where: { id: meetingId, circleId },
      data: { status: body.status },
    });
  }

  @UseGuards(AuthGuard, CircleIsolationGuard)
  @Get('minutes')
  listMinutes(@Param('circleId') circleId: string) {
    return this.prisma.meetingMinutes.findMany({ where: { circleId }, orderBy: { createdAt: 'desc' } });
  }

  @UseGuards(AuthGuard, CircleIsolationGuard)
  @Get('notices')
  listNotices(@Param('circleId') circleId: string) {
    return this.prisma.dispatchedSittingNotice.findMany({ where: { circleId }, orderBy: { createdAt: 'desc' } });
  }

  @UseGuards(AuthGuard, CircleIsolationGuard)
  @Post(':meetingId/minutes')
  createMinutes(@Param('circleId') circleId: string, @Param('meetingId') meetingId: string, @Body() body: { sections: unknown[] }) {
    return this.service.createMinutes(circleId, meetingId, body.sections ?? []);
  }

  @UseGuards(AuthGuard, CircleIsolationGuard)
  @Patch('minutes/:minutesId')
  updateMinutes(@Param('circleId') circleId: string, @Param('minutesId') minutesId: string, @Body() body: { sections: unknown[] }) {
    return this.service.updateMinutesSections(circleId, minutesId, body.sections ?? []);
  }

  @UseGuards(AuthGuard, CircleIsolationGuard)
  @Post('minutes/:minutesId/transition')
  transitionMinutes(@Req() req: any, @Param('circleId') circleId: string, @Param('minutesId') minutesId: string, @Body() body: { nextStage: 'reviewed' | 'locked' }) {
    return this.service.transitionMinutes(req.user.id, circleId, minutesId, body.nextStage);
  }

  @UseGuards(AuthGuard, CircleIsolationGuard)
  @Post('notices/dispatch')
  dispatchNotice(@Req() req: any, @Param('circleId') circleId: string, @Body() body: any) {
    return this.service.dispatchSittingNotice(req.user.id, circleId, body);
  }
}
