import { Body, Controller, Get, Param, Post, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../../core/auth.guard';
import { CircleIsolationGuard } from '../../core/circle-isolation.guard';
import { CircleLifecycleService, IssueInviteDto } from './circle-lifecycle.service';

@Controller('lifecycle')
export class CircleLifecycleController {
  constructor(private readonly service: CircleLifecycleService) {}

  @Get('health')
  health() {
    return { module: 'circle-lifecycle', status: 'ok' };
  }

  @UseGuards(AuthGuard, CircleIsolationGuard)
  @Post('circles/:circleId/invites')
  issueInvite(@Req() req: any, @Param('circleId') circleId: string, @Body() dto: IssueInviteDto) {
    return this.service.issueInvite(req.user.id, circleId, dto);
  }

  @UseGuards(AuthGuard)
  @Post('invites/:code/redeem')
  redeemInvite(@Req() req: any, @Param('code') code: string, @Body() body: { profileName?: string }) {
    return this.service.redeemInvite(req.user.id, code, body?.profileName);
  }

  @UseGuards(AuthGuard, CircleIsolationGuard)
  @Post('circles/:circleId/archive')
  archiveCircle(@Req() req: any, @Param('circleId') circleId: string) {
    return this.service.archiveCircle(req.user.id, circleId);
  }
}
