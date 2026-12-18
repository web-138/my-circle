import { Module } from '@nestjs/common';
import { MerryGoRoundController } from './merry-go-round.controller';
import { MerryGoRoundService } from './merry-go-round.service';
import { MgrLedgerService } from './mgr-ledger.service';

@Module({
  controllers: [MerryGoRoundController],
  providers: [MgrLedgerService, MerryGoRoundService],
  exports: [MgrLedgerService, MerryGoRoundService],
})
export class MerryGoRoundModule {}
