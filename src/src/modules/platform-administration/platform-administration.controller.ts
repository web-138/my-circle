import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../../core/auth.guard';
import { CircleIsolationGuard } from '../../core/circle-isolation.guard';
import { PrismaService } from '../../core/prisma.service';

@Controller('admin')
export class PlatformAdministrationController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('health')
  health() {
    return { module: 'platform-administration', status: 'ok' };
  }

  @UseGuards(AuthGuard)
  @Get()
  list() {
    return { module: 'platform-administration', items: [] };
  }
}
