import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../../core/auth.guard';
import { PrismaService } from '../../core/prisma.service';

@Controller('skills')
export class SkillsAndKnowledgeController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('health')
  health() {
    return { module: 'skills-and-knowledge', status: 'ok' };
  }

  @UseGuards(AuthGuard)
  @Get()
  list() {
    return this.prisma.skillProfile.findMany({ orderBy: { updatedAt: 'desc' } });
  }

  @UseGuards(AuthGuard)
  @Post()
  async upsertMine(@Req() req: any, @Body() body: { skills: string[]; mentoring?: boolean }) {
    const existing = await this.prisma.skillProfile.findFirst({ where: { userId: req.user.id } });
    if (existing) {
      return this.prisma.skillProfile.update({
        where: { id: existing.id },
        data: { skills: body.skills as object, mentoring: body.mentoring ?? existing.mentoring },
      });
    }
    return this.prisma.skillProfile.create({
      data: { userId: req.user.id, skills: body.skills as object, mentoring: body.mentoring ?? false },
    });
  }
}
