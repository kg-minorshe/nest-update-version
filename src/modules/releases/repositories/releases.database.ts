import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { mkdirSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';

@Injectable()
export class ReleasesDatabase implements OnModuleDestroy {
  readonly db;

  constructor() {
    mkdirSync('data', { recursive: true });
    this.db = new DatabaseSync('data/releases.sqlite');
    this.db.exec(`
      PRAGMA foreign_keys = ON;
      CREATE TABLE IF NOT EXISTS applications (
        id TEXT PRIMARY KEY, name TEXT NOT NULL, app_id TEXT NOT NULL UNIQUE
      );
        CREATE TABLE IF NOT EXISTS releases (
          id TEXT PRIMARY KEY,
          app_id TEXT NOT NULL REFERENCES applications(app_id),
          platform TEXT NOT NULL CHECK(platform IN ('android', 'ios')),
          actual_version_name TEXT NOT NULL,
          actual_version_code INTEGER NOT NULL,
          min_version_code INTEGER,
          description TEXT NOT NULL DEFAULT '',
          release_date TEXT NOT NULL,
          is_archive INTEGER NOT NULL DEFAULT 0 CHECK(is_archive IN (0, 1)),
          is_mandatory INTEGER NOT NULL DEFAULT 0 CHECK(is_mandatory IN (0, 1)),
          download_url TEXT,
          UNIQUE(app_id, platform, actual_version_code)
        );
      CREATE UNIQUE INDEX IF NOT EXISTS releases_active_platform
        ON releases (app_id, platform) WHERE is_archive = 0;
    `);
  }

  onModuleDestroy() {
    this.db.close();
  }
}
