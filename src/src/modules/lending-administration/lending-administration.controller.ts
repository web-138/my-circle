import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../../core/auth.guard';
import { CircleIsolationGuard } from '../../core/circle-isolation.guard';
import { PrismaService } from '../../core/prisma.service';

@Controller('circles/:circleId/loans')
export class LendingAdministrationController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('health')
  health() {
    return { module: 'lending-administration', status: 'ok' };
  }

  @UseGuards(AuthGuard, CircleIsolationGuard)
  @Get()
  list(@Param('circleId') circleId: string) {
    return this.prisma.loanRecord.findMany({ where: { circleId } });
  }
}
