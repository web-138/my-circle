import { Module } from '@nestjs/common';
import { TrustAndVerificationController } from './trust-and-verification.controller';

@Module({
  controllers: [TrustAndVerificationController],
})
export class TrustAndVerificationModule {}
