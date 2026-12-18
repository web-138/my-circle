import { Body, Controller, Get, Param, Post, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../../core/auth.guard';
import { MerryGoRoundService } from './merry-go-round.service';

@Controller()
export class MerryGoRoundController {
  constructor(private readonly service: MerryGoRoundService) {}

  @Get('mgr/health')
  health() {
    return { module: 'merry-go-round', spec: 'MYCIRCLE-MGR-PRD-001', status: 'ok' };
  }

  @UseGuards(AuthGuard)
  @Post('mgr/groups')
  createGroup(@Req() req: any, @Body() body: any) {
    return this.service.createGroup(req.user.id, body);
  }

  @UseGuards(AuthGuard)
  @Get('mgr/groups')
  listGroups(@Req() req: any) {
    return this.service.listGroupsForUser(req.user.id);
  }

  @UseGuards(AuthGuard)
  @Get('mgr/cycles/:cycleId/payout-eligibility')
  getEligibility(@Param('cycleId') cycleId: string) {
    return this.service.getCyclePayoutEligibility(cycleId);
  }

  @UseGuards(AuthGuard)
  @Post('mgr/cycles/:cycleId/payout-requests')
  requestPayout(
    @Req() req: any,
    @Param('cycleId') cycleId: string,
    @Body() body: { idempotencyKey: string; feeAmountMinor?: number },
  ) {
    return this.service.requestPayout(
      cycleId,
      req.user.id,
      body.idempotencyKey,
      body.feeAmountMinor ?? 0,
    );
  }

  @UseGuards(AuthGuard)
  @Post('mgr/payouts/:payoutId/approve')
  approvePayout(
    @Req() req: any,
    @Param('payoutId') payoutId: string,
    @Body() body: { reason?: string },
  ) {
    return this.service.approvePayout(payoutId, req.user.id, body?.reason);
  }

  @Post('payments/mpesa/callback')
  mpesaCallback(@Body() body: any) {
    return this.service.processMpesaCallback(body);
  }
}
