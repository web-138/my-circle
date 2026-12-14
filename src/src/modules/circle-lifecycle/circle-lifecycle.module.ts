import { Module } from '@nestjs/common';
import { CircleLifecycleController } from './circle-lifecycle.controller';
import { CircleLifecycleService } from './circle-lifecycle.service';

@Module({
  controllers: [CircleLifecycleController],
  providers: [CircleLifecycleService],
  exports: [CircleLifecycleService],
})
export class CircleLifecycleModule {}
