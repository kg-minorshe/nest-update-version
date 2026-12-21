import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ReleasesModule } from './modules/releases/releases.module';

const MODE = 'development';

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: `.env.${MODE || 'development'}.local`,
      isGlobal: true,
    }),
    ReleasesModule,
  ],
})
export class AppModule {}
