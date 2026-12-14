import { Module } from '@nestjs/common';
import { DisputeResolutionController } from './dispute-resolution.controller';
import { DisputeResolutionService } from './dispute-resolution.service';

@Module({ controllers: [DisputeResolutionController], providers: [DisputeResolutionService], exports: [DisputeResolutionService] })
export class DisputeResolutionModule {}
