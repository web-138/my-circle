import { Module } from '@nestjs/common';
import { SearchAndDiscoveryController } from './search-and-discovery.controller';
import { SearchAndDiscoveryService } from './search-and-discovery.service';

@Module({
  controllers: [SearchAndDiscoveryController],
  providers: [SearchAndDiscoveryService],
})
export class SearchAndDiscoveryModule {}
