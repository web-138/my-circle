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

  @UseGuards(AuthGuard)
  @Post('mgr/cycles/:cycleId/contributions')
  initiateContribution(
    @Req() req: any,
    @Param('cycleId') cycleId: string,
    @Body()
    body: {
      obligationId?: string;
      amountMinor: number;
      phoneNumber?: string;
      idempotencyKey: string;
    },
  ) {
    return this.service.initiateContribution(cycleId, req.user.id, body);
  }

  @UseGuards(AuthGuard)
  @Get('mgr/cycles/:cycleId/obligations')
  getCycleObligations(@Req() req: any, @Param('cycleId') cycleId: string) {
    return this.service.getCycleObligations(cycleId, req.user.id);
  }

  @UseGuards(AuthGuard)
  @Get('mgr/groups/:groupId/payouts')
  listGroupPayouts(@Req() req: any, @Param('groupId') groupId: string) {
    return this.service.listGroupPayouts(groupId, req.user.id);
  }

  @UseGuards(AuthGuard)
  @Post('mgr/cycles/:cycleId/advance')
  advanceCycle(@Req() req: any, @Param('cycleId') cycleId: string) {
    return this.service.advanceCycle(cycleId, req.user.id);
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
