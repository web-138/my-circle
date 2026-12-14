import { Module } from '@nestjs/common';
import { FinancialGovernanceController } from './financial-governance.controller';
import { FinancialGovernanceService } from './financial-governance.service';

@Module({ controllers: [FinancialGovernanceController], providers: [FinancialGovernanceService], exports: [FinancialGovernanceService] })
export class FinancialGovernanceModule {}
