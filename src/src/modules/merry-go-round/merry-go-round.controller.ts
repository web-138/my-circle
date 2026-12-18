import { Body, Controller, Get, Headers, Param, Post, Req, UseGuards } from '@nestjs/common';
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
  getEligibility(@Req() req: any, @Param('cycleId') cycleId: string) {
    return this.service.getCyclePayoutEligibility(cycleId, req.user.id);
  }

  @UseGuards(AuthGuard)
  @Post('mgr/cycles/:cycleId/payout-requests')
  requestPayout(
    @Req() req: any,
    @Param('cycleId') cycleId: string,
    @Body() body: { idempotencyKey: string },
  ) {
    return this.service.requestPayout(cycleId, req.user.id, body.idempotencyKey);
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
  mpesaCallback(
    @Headers('x-mpesa-signature') signature: string | undefined,
    @Body() body: any,
  ) {
    this.service.verifyMpesaCallbackSignature(signature, body);
    return this.service.processMpesaCallback(body);
  }
}
