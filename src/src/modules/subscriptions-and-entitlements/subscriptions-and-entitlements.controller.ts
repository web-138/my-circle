import { Controller, Get, NotFoundException, Param, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../../core/auth.guard';
import { CircleIsolationGuard } from '../../core/circle-isolation.guard';
import { PrismaService } from '../../core/prisma.service';

@Controller('circles/:circleId/subscription')
export class SubscriptionsAndEntitlementsController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('health')
  health() {
    return { module: 'subscriptions-and-entitlements', status: 'ok' };
  }

  @UseGuards(AuthGuard, CircleIsolationGuard)
  @Get()
  async getSubscription(@Param('circleId') circleId: string) {
    const sub = await this.prisma.subscription.findUnique({ where: { circleId } });
    if (!sub) throw new NotFoundException('Subscription not found');
    return sub;
  }
}
