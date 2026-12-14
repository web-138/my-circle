import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../../core/auth.guard';
import { CircleIsolationGuard } from '../../core/circle-isolation.guard';
import { PrismaService } from '../../core/prisma.service';

@Controller('search')
export class SearchAndDiscoveryController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('health')
  health() {
    return { module: 'search-and-discovery', status: 'ok' };
  }

  @UseGuards(AuthGuard)
  @Get()
  list() {
    return { module: 'search-and-discovery', items: [] };
  }
}
