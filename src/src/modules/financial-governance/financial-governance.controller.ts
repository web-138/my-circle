import { Body, Controller, Get, Param, Post, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../../core/auth.guard';
import { CircleIsolationGuard } from '../../core/circle-isolation.guard';
import { FinancialGovernanceService } from './financial-governance.service';

@Controller('circles/:circleId/approvals')
export class FinancialGovernanceController {
  constructor(private readonly service: FinancialGovernanceService) {}

  @Get('health')
  health() { return { module: 'financial-governance', status: 'ok' }; }

  @UseGuards(AuthGuard, CircleIsolationGuard)
  @Post('disbursements')
  request(@Req() req: any, @Param('circleId') circleId: string, @Body() body: { amountKes: number; purpose: string }) {
    return this.service.requestDisbursement(req.user.id, circleId, body);
  }

  @UseGuards(AuthGuard, CircleIsolationGuard)
  @Post('disbursements/:id/approve')
  approve(@Req() req: any, @Param('circleId') circleId: string, @Param('id') id: string) {
    return this.service.approveDisbursement(req.user.id, circleId, id);
  }
}
