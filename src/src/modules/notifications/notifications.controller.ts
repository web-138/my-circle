import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../../core/auth.guard';
import { CircleIsolationGuard } from '../../core/circle-isolation.guard';
import { PrismaService } from '../../core/prisma.service';

@Controller('notifications')
export class NotificationsController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('health')
  health() {
    return { module: 'notifications', status: 'ok' };
  }

  @UseGuards(AuthGuard)
  @Get()
  list() {
    return this.prisma.notification.findMany({});
  }
}
