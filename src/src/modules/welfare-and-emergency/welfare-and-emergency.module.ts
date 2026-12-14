import { Module } from '@nestjs/common';
import { WelfareAndEmergencyController } from './welfare-and-emergency.controller';

@Module({ controllers: [WelfareAndEmergencyController] })
export class WelfareAndEmergencyModule {}
