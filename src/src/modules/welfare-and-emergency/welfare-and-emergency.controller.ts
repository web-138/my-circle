import { Body, Controller, Get, NotFoundException, Param, Post, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../../core/auth.guard';
import { CircleIsolationGuard } from '../../core/circle-isolation.guard';
import { PrismaService } from '../../core/prisma.service';

@Controller('circles/:circleId/welfare')
export class WelfareAndEmergencyController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('health')
  health() {
    return { module: 'welfare-and-emergency', status: 'ok' };
  }

  @UseGuards(AuthGuard, CircleIsolationGuard)
  @Get()
  list(@Param('circleId') circleId: string) {
    return this.prisma.welfareCase.findMany({ where: { circleId }, orderBy: { createdAt: 'desc' } });
  }

  @UseGuards(AuthGuard, CircleIsolationGuard)
  @Post()
  create(
    @Req() req: any,
    @Param('circleId') circleId: string,
    @Body() body: { title: string; confidentialityTier?: string },
  ) {
    return this.prisma.welfareCase.create({
      data: {
        circleId,
        subjectUserId: req.user.id,
        title: body.title,
        confidentialityTier: body.confidentialityTier ?? 'restricted',
        status: 'open',
      },
    });
  }

  @UseGuards(AuthGuard, CircleIsolationGuard)
  @Post(':id/status')
  async updateStatus(
    @Param('circleId') circleId: string,
    @Param('id') id: string,
    @Body() body: { status: string },
  ) {
    const existing = await this.prisma.welfareCase.findFirst({ where: { id, circleId } });
    if (!existing) throw new NotFoundException('Welfare case not found');
    return this.prisma.welfareCase.update({
      where: { id },
      data: { status: body.status },
    });
  }
}
