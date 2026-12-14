import { Module } from '@nestjs/common';
import { IdentityAndMembershipController } from './identity-and-membership.controller';
import { IdentityAndMembershipService } from './identity-and-membership.service';

@Module({
  controllers: [IdentityAndMembershipController],
  providers: [IdentityAndMembershipService],
  exports: [IdentityAndMembershipService],
})
export class IdentityAndMembershipModule {}
