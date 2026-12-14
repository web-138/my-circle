import { Body, Controller, Get, Param, Post, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../../core/auth.guard';
import { CircleIsolationGuard } from '../../core/circle-isolation.guard';
import { FinancialManagementService } from './financial-management.service';

@Controller('circles/:circleId/finance')
export class FinancialManagementController {
  constructor(private readonly service: FinancialManagementService) {}

  @Get('health')
  health() { return { module: 'financial-management', status: 'ok' }; }

  @UseGuards(AuthGuard, CircleIsolationGuard)
  @Post('payment-intents')
  createIntent(@Req() req: any, @Param('circleId') circleId: string, @Body() body: any) {
    return this.service.createPaymentIntent(req.user.id, circleId, body);
  }

  @UseGuards(AuthGuard, CircleIsolationGuard)
  @Get('contributions')
  listContributions(@Param('circleId') circleId: string) {
    return this.service.listContributions(circleId);
  }

  @UseGuards(AuthGuard, CircleIsolationGuard)
  @Post('contributions')
  recordContribution(@Req() req: any, @Param('circleId') circleId: string, @Body() body: any) {
    return this.service.recordContribution(req.user.id, circleId, body);
  }

  @UseGuards(AuthGuard, CircleIsolationGuard)
  @Post('contributions/:id/reconcile')
  reconcileContribution(@Req() req: any, @Param('circleId') circleId: string, @Param('id') id: string) {
    return this.service.reconcileContribution(req.user.id, circleId, id);
  }

  @UseGuards(AuthGuard, CircleIsolationGuard)
  @Get('reconciliation/batches')
  listReconciliation(@Param('circleId') circleId: string) {
    return this.service.listReconciliationState(circleId);
  }

  @UseGuards(AuthGuard, CircleIsolationGuard)
  @Post('reconciliation/batches')
  ingestBatch(@Req() req: any, @Param('circleId') circleId: string, @Body() body: any) {
    return this.service.ingestStatementBatch(req.user.id, circleId, body);
  }

  @UseGuards(AuthGuard, CircleIsolationGuard)
  @Post('reconciliation/rows/:rowId/review')
  reviewRow(@Param('circleId') circleId: string, @Param('rowId') rowId: string, @Body() body: any) {
    return this.service.reviewStatementMatch(circleId, rowId, body);
  }

  @UseGuards(AuthGuard, CircleIsolationGuard)
  @Post('reconciliation/commit')
  commitMatches(@Req() req: any, @Param('circleId') circleId: string, @Body() body: { rowIds: string[] }) {
    return this.service.commitReviewedMatches(req.user.id, circleId, body.rowIds);
  }
}
