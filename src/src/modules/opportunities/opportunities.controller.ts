import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../../core/auth.guard';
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
    return this.prisma.opportunity.findMany({ orderBy: { createdAt: 'desc' } });
  }

  @UseGuards(AuthGuard)
  @Post()
  create(@Body() body: { title: string; circleId?: string; audience?: string }) {
    return this.prisma.opportunity.create({
      data: {
        title: body.title,
        circleId: body.circleId ?? null,
        audience: body.audience ?? 'ecosystem',
        status: 'published',
      },
    });
  }
}
