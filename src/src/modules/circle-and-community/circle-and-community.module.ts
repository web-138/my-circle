import { Module } from '@nestjs/common';
import { CircleAndCommunityController } from './circle-and-community.controller';
import { CircleAndCommunityService } from './circle-and-community.service';

@Module({
  controllers: [CircleAndCommunityController],
  providers: [CircleAndCommunityService],
  exports: [CircleAndCommunityService],
})
export class CircleAndCommunityModule {}
