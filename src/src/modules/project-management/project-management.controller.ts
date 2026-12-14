import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../../core/auth.guard';
import { CircleIsolationGuard } from '../../core/circle-isolation.guard';
import { PrismaService } from '../../core/prisma.service';

@Controller('circles/:circleId/projects')
export class ProjectManagementController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('health')
  health() {
    return { module: 'project-management', status: 'ok' };
  }

  @UseGuards(AuthGuard, CircleIsolationGuard)
  @Get()
  list(@Param('circleId') circleId: string) {
    return this.prisma.project.findMany({ where: { circleId }, orderBy: { createdAt: 'desc' } });
  }

  @UseGuards(AuthGuard, CircleIsolationGuard)
  @Post()
  create(@Param('circleId') circleId: string, @Body() body: { title: string; status?: string }) {
    return this.prisma.project.create({
      data: { circleId, title: body.title, status: body.status ?? 'active' },
    });
  }

  @UseGuards(AuthGuard, CircleIsolationGuard)
  @Patch(':id')
  update(@Param('circleId') circleId: string, @Param('id') id: string, @Body() body: { status: string }) {
    return this.prisma.project.updateMany({ where: { id, circleId }, data: { status: body.status } });
  }
}
