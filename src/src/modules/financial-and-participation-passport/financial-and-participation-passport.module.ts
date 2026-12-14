import { Module } from '@nestjs/common';
import { FinancialAndParticipationPassportController } from './financial-and-participation-passport.controller';

@Module({ controllers: [FinancialAndParticipationPassportController] })
export class FinancialAndParticipationPassportModule {}
