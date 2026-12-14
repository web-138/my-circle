import { Body, Controller, Get, NotFoundException, Param, Post, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../../core/auth.guard';
import { PrismaService } from '../../core/prisma.service';

@Controller('passport')
export class FinancialAndParticipationPassportController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('health')
  health() {
    return { module: 'financial-and-participation-passport', status: 'ok' };
  }

  @UseGuards(AuthGuard)
  @Get()
  list(@Req() req: any) {
    return this.prisma.passportShare.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' },
    });
  }

  @UseGuards(AuthGuard)
  @Post()
  create(@Req() req: any, @Body() body: { recipient: string; purpose: string }) {
    return this.prisma.passportShare.create({
      data: {
        userId: req.user.id,
        scopeJson: { recipient: body.recipient, purpose: body.purpose } as object,
        status: 'active',
      },
    });
  }

  @UseGuards(AuthGuard)
  @Post(':id/revoke')
  async revoke(@Req() req: any, @Param('id') id: string) {
    const existing = await this.prisma.passportShare.findFirst({ where: { id, userId: req.user.id } });
    if (!existing) throw new NotFoundException('Passport share not found');
    return this.prisma.passportShare.update({
      where: { id },
      data: { status: 'revoked' },
    });
  }
}
