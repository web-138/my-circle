import { Module } from '@nestjs/common';
import { CustomerSupportController } from './customer-support.controller';

@Module({ controllers: [CustomerSupportController] })
export class CustomerSupportModule {}
