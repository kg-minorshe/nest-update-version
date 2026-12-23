import { Module } from '@nestjs/common';
import { AppsService } from './services/apps.service';
import { ReleasesService } from './services/releases.service';
import { ReleasesRepository } from './repositories/releases.repository';
import { AppsRepository } from './repositories/apps.repository';
import { ReleasesDatabase } from './repositories/releases.database';
import { AppsController } from './controllers/apps.controller';
import { ReleasesController } from './controllers/releases.controller';
import { StoreParserService } from './services/store-parser.service';

@Module({
  controllers: [ReleasesController, AppsController],
  providers: [
    AppsService,
    ReleasesService,
    ReleasesRepository,
    AppsRepository,
    ReleasesDatabase,
    StoreParserService,
  ],
})
export class ReleasesModule {}
