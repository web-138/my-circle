import { Body, Controller, Get, Param, Post, Query, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../../core/auth.guard';
import { MessagingService } from './messaging.service';

@Controller('messaging')
@UseGuards(AuthGuard)
export class MessagingController {
  constructor(private readonly service: MessagingService) {}

  @Get('threads')
  listThreads(
    @Req() req: any,
    @Query('category') category?: string,
    @Query('search') search?: string,
  ) {
    return this.service.listThreads(req.user.id, category, search);
  }

  @Post('threads/:threadId/messages')
  sendMessage(@Req() req: any, @Param('threadId') threadId: string, @Body() body: any) {
    return this.service.sendMessage(threadId, req.user.id, body);
  }

  @Post('threads/:threadId/read')
  markRead(@Req() req: any, @Param('threadId') threadId: string) {
    return this.service.markThreadRead(threadId, req.user.id);
  }

  @Post('threads/:threadId/request-decision')
  decideRequest(
    @Req() req: any,
    @Param('threadId') threadId: string,
    @Body() body: { decision: 'accept' | 'decline' },
  ) {
    return this.service.decideRequest(threadId, req.user.id, body.decision);
  }

  @Post('threads/:threadId/block')
  toggleBlock(
    @Req() req: any,
    @Param('threadId') threadId: string,
    @Body() body: { blocked: boolean },
  ) {
    return this.service.toggleBlock(threadId, req.user.id, Boolean(body.blocked));
  }

  @Post('threads/:threadId/report')
  reportThread(
    @Req() req: any,
    @Param('threadId') threadId: string,
    @Body() body: { reason: string },
  ) {
    return this.service.reportThread(threadId, req.user.id, body.reason);
  }

  @Get('attachments/:attachmentId')
  getAttachment(@Req() req: any, @Param('attachmentId') attachmentId: string) {
    return this.service.getAttachment(attachmentId, req.user.id);
  }
}
