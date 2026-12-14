import { Module } from '@nestjs/common';
import { SearchAndDiscoveryController } from './search-and-discovery.controller';

@Module({ controllers: [SearchAndDiscoveryController] })
export class SearchAndDiscoveryModule {}
