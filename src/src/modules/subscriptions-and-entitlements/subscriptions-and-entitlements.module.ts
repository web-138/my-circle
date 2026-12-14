import { Module } from '@nestjs/common';
import { SubscriptionsAndEntitlementsController } from './subscriptions-and-entitlements.controller';

@Module({
  controllers: [SubscriptionsAndEntitlementsController],
})
export class SubscriptionsAndEntitlementsModule {}
