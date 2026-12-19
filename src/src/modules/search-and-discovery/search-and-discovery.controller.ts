import { Body, Controller, Get, Post, Query, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../../core/auth.guard';
import { CreateDiscoverContentDto } from './search-and-discovery.dto';
import { SearchAndDiscoveryService } from './search-and-discovery.service';

@Controller('search')
export class SearchAndDiscoveryController {
  constructor(private readonly service: SearchAndDiscoveryService) {}

  @Get('health')
  health() {
    return { module: 'search-and-discovery', status: 'ok' };
  }

  @Get()
  list(
    @Query('q') query?: string,
    @Query('type') type?: string,
    @Query('limit') limit?: string,
  ) {
    return this.service.list(query, type, limit);
  }

  @UseGuards(AuthGuard)
  @Post('content')
  create(@Req() req: { user: { id: string } }, @Body() dto: CreateDiscoverContentDto) {
    return this.service.create(req.user.id, dto);
  }
}
