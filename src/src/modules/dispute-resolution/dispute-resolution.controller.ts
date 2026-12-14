import { Body, Controller, Get, Param, Post, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../../core/auth.guard';
import { CircleIsolationGuard } from '../../core/circle-isolation.guard';
import { DisputeResolutionService } from './dispute-resolution.service';

@Controller('circles/:circleId/disputes')
export class DisputeResolutionController {
  constructor(private readonly service: DisputeResolutionService) {}

  @Get('health')
  health() { return { module: 'dispute-resolution', status: 'ok' }; }

  @UseGuards(AuthGuard, CircleIsolationGuard)
  @Get()
  list(@Param('circleId') circleId: string) {
    return this.service.listDisputes(circleId);
  }

  @UseGuards(AuthGuard, CircleIsolationGuard)
  @Get('dossiers')
  listDossiers(@Param('circleId') circleId: string) {
    return this.service.listDossiers(circleId);
  }

  @UseGuards(AuthGuard, CircleIsolationGuard)
  @Post()
  file(@Req() req: any, @Param('circleId') circleId: string, @Body() body: { againstUserId?: string; summary: string }) {
    return this.service.fileDispute(req.user.id, circleId, body);
  }

  @UseGuards(AuthGuard, CircleIsolationGuard)
  @Post(':id/assign')
  assign(@Req() req: any, @Param('circleId') circleId: string, @Param('id') id: string, @Body() body: { reviewerUserId: string }) {
    return this.service.assignReviewer(req.user.id, circleId, id, body.reviewerUserId);
  }

  @UseGuards(AuthGuard, CircleIsolationGuard)
  @Post(':id/dossiers')
  createDossier(@Param('circleId') circleId: string, @Param('id') id: string) {
    return this.service.createDossier(circleId, id);
  }

  @UseGuards(AuthGuard, CircleIsolationGuard)
  @Post('dossiers/:dossierId/stage')
  advanceStage(@Param('circleId') circleId: string, @Param('dossierId') dossierId: string, @Body() body: { nextStage: any }) {
    return this.service.advanceMediationStage(circleId, dossierId, body.nextStage);
  }

  @UseGuards(AuthGuard, CircleIsolationGuard)
  @Post('dossiers/:dossierId/notes')
  addNote(@Param('circleId') circleId: string, @Param('dossierId') dossierId: string, @Body() body: { body: string }) {
    return this.service.addNeutralNote(circleId, dossierId, body.body);
  }
}
