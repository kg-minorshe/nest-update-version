import type { CreateReleaseBody } from '../../../types/release';
import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ReleasesService } from '../services/releases.service';

@Controller('releases')
export class ReleasesController {
  constructor(private readonly service: ReleasesService) {}

  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Get('check')
  check(
    @Query('app_id') appId?: string,
    @Query('platform') platform?: string,
    @Query('current_version') currentVersion?: string,
  ) {
    return this.service.check(appId, platform, currentVersion);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Post()
  create(@Body() body: CreateReleaseBody) {
    return this.service.create(body);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() body: Partial<CreateReleaseBody>) {
    return this.service.update(id, body);
  }
}
