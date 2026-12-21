import { AppsService } from './services/apps.service';
import { AppsRepository } from './repositories/apps.repository';
import { ReleasesDatabase } from './repositories/releases.database';
import { AppsController } from './controllers/apps.controller';
import { Module } from '@nestjs/common';
import { ReleasesController } from './controllers/releases.controller';
import { ReleasesService } from './services/releases.service';
import { ReleasesRepository } from './repositories/releases.repository';

@Module({
  controllers: [ReleasesController, AppsController],
  providers: [
    ReleasesService,
    ReleasesRepository,
    AppsService,
    AppsRepository,
    ReleasesDatabase,
  ],
})
export class ReleasesModule {}
