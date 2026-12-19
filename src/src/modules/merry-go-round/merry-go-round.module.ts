import { Module } from '@nestjs/common';
import { MerryGoRoundController } from './merry-go-round.controller';
import { MerryGoRoundService } from './merry-go-round.service';
import { MgrLedgerService } from './mgr-ledger.service';
import { PaymentProviderService } from './payment-provider.service';

@Module({
  controllers: [MerryGoRoundController],
  providers: [MgrLedgerService, PaymentProviderService, MerryGoRoundService],
  exports: [MgrLedgerService, PaymentProviderService, MerryGoRoundService],
})
export class MerryGoRoundModule {}
