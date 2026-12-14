import { Body, Controller, Get, Param, Post, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../../core/auth.guard';
import { CircleIsolationGuard } from '../../core/circle-isolation.guard';
import { PrismaService } from '../../core/prisma.service';
import { GovernanceAndVotingService } from './governance-and-voting.service';

@Controller('circles/:circleId/governance')
export class GovernanceAndVotingController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly service: GovernanceAndVotingService,
  ) {}

  @Get('health')
  health() { return { module: 'governance-and-voting', status: 'ok' }; }

  @UseGuards(AuthGuard, CircleIsolationGuard)
  @Get('votes')
  listVotes(@Param('circleId') circleId: string) {
    return this.prisma.vote.findMany({ where: { circleId }, orderBy: { createdAt: 'desc' } });
  }

  @UseGuards(AuthGuard, CircleIsolationGuard)
  @Post('votes')
  createVote(
    @Param('circleId') circleId: string,
    @Body() body: { title: string; ballotType?: 'open' | 'secret'; quorumPct?: number },
  ) {
    return this.prisma.vote.create({
      data: {
        circleId,
        title: body.title,
        ballotType: body.ballotType ?? 'secret',
        quorumPct: body.quorumPct ?? 51,
        status: 'open',
      },
    });
  }

  @UseGuards(AuthGuard, CircleIsolationGuard)
  @Post('votes/:id/close')
  closeVote(@Param('circleId') circleId: string, @Param('id') id: string) {
    return this.prisma.vote.updateMany({
      where: { id, circleId },
      data: { status: 'closed' },
    });
  }

  @UseGuards(AuthGuard, CircleIsolationGuard)
  @Get('constitution')
  listConstitution(@Param('circleId') circleId: string) {
    return this.prisma.constitutionVersion.findMany({ where: { circleId }, orderBy: { version: 'desc' } });
  }

  @UseGuards(AuthGuard, CircleIsolationGuard)
  @Get('elections')
  listElections(@Param('circleId') circleId: string) {
    return this.prisma.election.findMany({ where: { circleId }, orderBy: { createdAt: 'desc' } });
  }

  @UseGuards(AuthGuard, CircleIsolationGuard)
  @Post('constitution/draft')
  saveDraft(@Param('circleId') circleId: string, @Body() body: any) {
    return this.service.saveDraftConstitution(circleId, body);
  }

  @UseGuards(AuthGuard, CircleIsolationGuard)
  @Post('constitution/adopt')
  adopt(@Req() req: any, @Param('circleId') circleId: string, @Body() body: { adoptionSummary: string }) {
    return this.service.adoptConstitutionVersion(req.user.id, circleId, body.adoptionSummary);
  }

  @UseGuards(AuthGuard, CircleIsolationGuard)
  @Post('elections')
  createElection(@Req() req: any, @Param('circleId') circleId: string, @Body() body: any) {
    return this.service.createElection(req.user.id, circleId, body);
  }

  @UseGuards(AuthGuard, CircleIsolationGuard)
  @Post('elections/:id/transition')
  transitionElection(@Param('circleId') circleId: string, @Param('id') id: string, @Body() body: { nextStage: 'vetting' | 'open' | 'closed' }) {
    return this.service.transitionElection(circleId, id, body.nextStage);
  }

  @UseGuards(AuthGuard, CircleIsolationGuard)
  @Post('elections/:id/ballots')
  castBallot(@Req() req: any, @Param('circleId') circleId: string, @Param('id') id: string, @Body() body: { candidateId: string }) {
    return this.service.castSecretBallot(req.user.id, circleId, id, body.candidateId);
  }
}
