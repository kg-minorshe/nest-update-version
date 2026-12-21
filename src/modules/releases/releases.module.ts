import { Module } from '@nestjs/common';
import { ReleasesController } from './controllers/releases.controller';
import { ReleasesService } from './services/releases.service';
import { ReleasesRepository } from './repositories/releases.repository';

@Module({
  controllers: [ReleasesController],
  providers: [ReleasesService, ReleasesRepository],
})
export class ReleasesModule {}
