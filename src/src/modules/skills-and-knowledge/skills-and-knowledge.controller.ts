import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../../core/auth.guard';
import { CircleIsolationGuard } from '../../core/circle-isolation.guard';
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
    return this.prisma.skillProfile.findMany({});
  }
}
