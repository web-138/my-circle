import { Module } from '@nestjs/common';
import { GovernanceAndVotingController } from './governance-and-voting.controller';
import { GovernanceAndVotingService } from './governance-and-voting.service';

@Module({
  controllers: [GovernanceAndVotingController],
  providers: [GovernanceAndVotingService],
  exports: [GovernanceAndVotingService],
})
export class GovernanceAndVotingModule {}
