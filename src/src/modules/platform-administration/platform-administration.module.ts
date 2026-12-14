import { Module } from '@nestjs/common';
import { PlatformAdministrationController } from './platform-administration.controller';
import { PlatformAdministrationService } from './platform-administration.service';

@Module({
  controllers: [PlatformAdministrationController],
  providers: [PlatformAdministrationService],
  exports: [PlatformAdministrationService],
})
export class PlatformAdministrationModule {}
