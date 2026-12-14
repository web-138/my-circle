import { Module } from '@nestjs/common';
import { CollectiveCommerceController } from './collective-commerce.controller';

@Module({ controllers: [CollectiveCommerceController] })
export class CollectiveCommerceModule {}
