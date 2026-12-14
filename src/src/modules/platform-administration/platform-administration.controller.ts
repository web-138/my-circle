import { Body, Controller, Get, Param, Post, Query, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../../core/auth.guard';
import { PlatformAdminGuard } from '../../core/platform-admin.guard';
import {
  AssignStaffRoleDto,
  PlatformAdministrationService,
  ReviewVerificationDto,
  TransitionTicketDto,
  UpdateCircleStatusDto,
  UpdateSubscriptionDto,
} from './platform-administration.service';

@Controller('admin')
export class PlatformAdministrationController {
  constructor(private readonly service: PlatformAdministrationService) {}

  @Get('health')
  health() {
    return { module: 'platform-administration', status: 'ok' };
  }

  @UseGuards(AuthGuard, PlatformAdminGuard)
  @Get('overview')
  getOverview() {
    return this.service.getOverview();
  }

  @UseGuards(AuthGuard, PlatformAdminGuard)
  @Get('circles')
  listCircles() {
    return this.service.listCirclesMetadata();
  }

  @UseGuards(AuthGuard, PlatformAdminGuard)
  @Post('circles/:circleId/status')
  updateCircleStatus(
    @Req() req: any,
    @Param('circleId') circleId: string,
    @Body() dto: UpdateCircleStatusDto,
  ) {
    return this.service.updateCircleStatus(req.user.id, circleId, dto);
  }

  @UseGuards(AuthGuard, PlatformAdminGuard)
  @Post('circles/:circleId/subscription')
  updateSubscription(
    @Req() req: any,
    @Param('circleId') circleId: string,
    @Body() dto: UpdateSubscriptionDto,
  ) {
    return this.service.updateCircleSubscription(req.user.id, circleId, dto);
  }

  @UseGuards(AuthGuard, PlatformAdminGuard)
  @Get('users')
  listUsers() {
    return this.service.listUsers();
  }

  @UseGuards(AuthGuard, PlatformAdminGuard)
  @Post('users/:userId/staff-role')
  assignStaffRole(
    @Req() req: any,
    @Param('userId') userId: string,
    @Body() dto: AssignStaffRoleDto,
  ) {
    return this.service.assignStaffRole(req.user.id, userId, dto);
  }

  @UseGuards(AuthGuard, PlatformAdminGuard)
  @Get('verifications')
  listVerifications(@Query('status') status?: string) {
    return this.service.listVerifications(status);
  }

  @UseGuards(AuthGuard, PlatformAdminGuard)
  @Post('verifications/:id/review')
  reviewVerification(
    @Req() req: any,
    @Param('id') id: string,
    @Body() dto: ReviewVerificationDto,
  ) {
    return this.service.reviewVerification(req.user.id, id, dto);
  }

  @UseGuards(AuthGuard, PlatformAdminGuard)
  @Get('tickets')
  listTickets(@Query('status') status?: string) {
    return this.service.listTickets(status);
  }

  @UseGuards(AuthGuard, PlatformAdminGuard)
  @Post('tickets/:id/transition')
  transitionTicket(
    @Req() req: any,
    @Param('id') id: string,
    @Body() dto: TransitionTicketDto,
  ) {
    return this.service.transitionTicket(req.user.id, id, dto);
  }

  @UseGuards(AuthGuard, PlatformAdminGuard)
  @Get('audit-logs')
  listAuditLogs(@Query('limit') limit?: string) {
    return this.service.listAuditLogs(limit ? Number(limit) : 50);
  }

  @UseGuards(AuthGuard, PlatformAdminGuard)
  @Get('outbox')
  listOutbox(@Query('limit') limit?: string) {
    return this.service.listOutboxEvents(limit ? Number(limit) : 50);
  }
}
