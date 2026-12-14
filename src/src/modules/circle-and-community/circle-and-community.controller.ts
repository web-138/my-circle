import { Body, Controller, Get, Param, Post, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../../core/auth.guard';
import { CircleIsolationGuard } from '../../core/circle-isolation.guard';
import { CircleAndCommunityService, CreateCircleDto, ProposeConnectionDto } from './circle-and-community.service';

@Controller('circles')
export class CircleAndCommunityController {
  constructor(private readonly service: CircleAndCommunityService) {}

  @Get('health')
  health() {
    return { module: 'circle-and-community', status: 'ok' };
  }

  @Get('discover')
  listDiscoverable() {
    return this.service.listDiscoverableCircles();
  }

  @Get('discover/:slug')
  getDiscoverableBySlug(@Param('slug') slug: string) {
    return this.service.getDiscoverableCircleBySlug(slug);
  }

  @UseGuards(AuthGuard)
  @Post()
  createCircle(@Req() req: any, @Body() dto: CreateCircleDto) {
    return this.service.createCircle(req.user.id, dto);
  }

  @UseGuards(AuthGuard, CircleIsolationGuard)
  @Get(':circleId')
  getCircle(@Param('circleId') circleId: string) {
    return this.service.getCircleForMember(circleId);
  }

  @UseGuards(AuthGuard, CircleIsolationGuard)
  @Post(':circleId/connections')
  proposeConnection(@Req() req: any, @Param('circleId') circleId: string, @Body() dto: ProposeConnectionDto) {
    return this.service.proposeConnection(req.user.id, circleId, dto);
  }

  @UseGuards(AuthGuard, CircleIsolationGuard)
  @Post(':circleId/connections/:connectionId/approve')
  approveConnection(
    @Req() req: any,
    @Param('circleId') circleId: string,
    @Param('connectionId') connectionId: string,
  ) {
    return this.service.approveConnection(req.user.id, circleId, connectionId);
  }
}
