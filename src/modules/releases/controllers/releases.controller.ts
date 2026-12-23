import type { CreateReleaseBody } from '../../../types/release';
import {
  Body,
  ConflictException,
  Controller,
  BadRequestException,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ReleasesService } from '../services/releases.service';
import { StoreParserService } from '../services/store-parser.service';
import { AppsRepository } from '../repositories/apps.repository';

@Controller('releases')
export class ReleasesController {
  private isSyncing = false;

  constructor(
    private readonly service: ReleasesService,
    private readonly storeParser: StoreParserService,
    private readonly apps: AppsRepository,
  ) {}

  @Get('sync-stores')
  async syncStores(
    @Query('app_id') appId?: string,
    @Query('platform') platform?: string,
  ) {
    if (this.isSyncing) throw new ConflictException('Синхронизация уже выполняется');
    if (!appId?.trim()) throw new BadRequestException('Укажите app_id');
    if (platform !== 'ios' && platform !== 'android')
      throw new BadRequestException('Укажите platform: ios или android');
    const app = this.apps.findByAppId(appId.trim());
    if (!app) throw new BadRequestException('Приложение не найдено');

    this.isSyncing = true;
    try {
      return await this.storeParser.parseAll(
        {
          iosUrl:
            typeof app.ios_store_url === 'string' ? app.ios_store_url : null,
          androidUrl:
            typeof app.android_store_url === 'string'
              ? app.android_store_url
              : null,
          rustoreUrl:
            typeof app.rustore_url === 'string' ? app.rustore_url : null,
        },
        platform,
      );
    } finally {
      this.isSyncing = false;
    }
  }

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
