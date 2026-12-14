import { Module } from '@nestjs/common';
import { PlatformAdministrationController } from './platform-administration.controller';

@Module({ controllers: [PlatformAdministrationController] })
export class PlatformAdministrationModule {}
