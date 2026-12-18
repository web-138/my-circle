import { Body, Controller, ForbiddenException, Get, Param, Patch, Post, Put, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../../core/auth.guard';
import { CircleIsolationGuard } from '../../core/circle-isolation.guard';
import {
  IdentityAndMembershipService,
  UpdateOnboardingDto,
  UpsertUserDto,
} from './identity-and-membership.service';

@Controller()
export class IdentityAndMembershipController {
  constructor(private readonly service: IdentityAndMembershipService) {}

  @Get('users/health')
  health() {
    return { module: 'identity-and-membership', status: 'ok' };
  }

  @UseGuards(AuthGuard)
  @Get('users/me')
  getMe(@Req() req: any) {
    return this.service.getMe(req.user.id);
  }

  @UseGuards(AuthGuard)
  @Patch('users/me/onboarding')
  updateOnboarding(@Req() req: any, @Body() dto: UpdateOnboardingDto) {
    return this.service.updateOnboarding(req.user.id, dto);
  }

  @UseGuards(AuthGuard)
  @Put('users/register')
  registerOrSync(@Req() req: any, @Body() dto: UpsertUserDto) {
    if (req.user?.firebaseUid && dto.firebaseUid && dto.firebaseUid !== req.user.firebaseUid) {
      throw new ForbiddenException('Cannot register or sync another user');
    }
    return this.service.upsertUser({
      ...dto,
      firebaseUid: req.user?.firebaseUid || dto.firebaseUid,
    });
  }

  @UseGuards(AuthGuard, CircleIsolationGuard)
  @Get('circles/:circleId/members')
  listMembers(@Param('circleId') circleId: string) {
    return this.service.listCircleMembers(circleId);
  }

  @UseGuards(AuthGuard, CircleIsolationGuard)
  @Post('circles/:circleId/members/:membershipId/roles/:roleId')
  assignRole(
    @Req() req: any,
    @Param('circleId') circleId: string,
    @Param('membershipId') membershipId: string,
    @Param('roleId') roleId: string,
  ) {
    return this.service.assignRole(req.user.id, circleId, membershipId, roleId);
  }
}
