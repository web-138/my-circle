import { Module } from '@nestjs/common';
import { LendingAdministrationController } from './lending-administration.controller';

@Module({ controllers: [LendingAdministrationController] })
export class LendingAdministrationModule {}
