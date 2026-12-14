import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../../core/auth.guard';
import { CircleIsolationGuard } from '../../core/circle-isolation.guard';
import { PrismaService } from '../../core/prisma.service';

@Controller('opportunities')
export class OpportunitiesController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('health')
  health() {
    return { module: 'opportunities', status: 'ok' };
  }

  @UseGuards(AuthGuard)
  @Get()
  list() {
    return this.prisma.opportunity.findMany({});
  }
}
