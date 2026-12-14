import { Module } from '@nestjs/common';
import { MeetingsAndEventsController } from './meetings-and-events.controller';
import { MeetingsAndEventsService } from './meetings-and-events.service';

@Module({
  controllers: [MeetingsAndEventsController],
  providers: [MeetingsAndEventsService],
  exports: [MeetingsAndEventsService],
})
export class MeetingsAndEventsModule {}
