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
        id TEXT PRIMARY KEY, name TEXT NOT NULL, app_id TEXT NOT NULL UNIQUE,
        ios_store_url TEXT,
        android_store_url TEXT,
        rustore_url TEXT,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
      CREATE TABLE IF NOT EXISTS releases (
        id TEXT PRIMARY KEY,
        app_id TEXT NOT NULL REFERENCES applications(app_id) ON DELETE CASCADE,
        platform TEXT NOT NULL CHECK(platform IN ('android', 'ios')),
        actual_version_name TEXT NOT NULL,
        actual_version_code INTEGER NOT NULL,
        min_version_code INTEGER,
        description TEXT NOT NULL DEFAULT '',
        release_date TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active', 'inactive', 'archive')),
        is_mandatory INTEGER NOT NULL DEFAULT 0 CHECK(is_mandatory IN (0, 1)),
        download_url TEXT,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(app_id, platform, actual_version_code)
      );
      CREATE UNIQUE INDEX IF NOT EXISTS releases_active_platform
        ON releases (app_id, platform) WHERE status = 'active';
      CREATE TRIGGER IF NOT EXISTS releases_updated_at
        AFTER UPDATE OF app_id, platform, actual_version_name, actual_version_code,
          min_version_code, description, release_date, status, is_mandatory, download_url
        ON releases
        BEGIN
          UPDATE releases SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
        END;
    `);
    const applicationColumns = this.db
        .prepare('PRAGMA table_info(applications)')
        .all() as Array<{ name: string }>;
    const columns = new Set(applicationColumns.map((column) => column.name));
    if (!columns.has('ios_store_url'))
        this.db.exec('ALTER TABLE applications ADD COLUMN ios_store_url TEXT');
    if (!columns.has('android_store_url'))
        this.db.exec('ALTER TABLE applications ADD COLUMN android_store_url TEXT');
    if (!columns.has('rustore_url'))
        this.db.exec('ALTER TABLE applications ADD COLUMN rustore_url TEXT');
    this.db.exec(`
        DROP TRIGGER IF EXISTS applications_updated_at;
        CREATE TRIGGER applications_updated_at
          AFTER UPDATE OF name, app_id, ios_store_url, android_store_url, rustore_url ON applications
          BEGIN
            UPDATE applications SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
          END;
    `);
  }

  onModuleDestroy() {
    this.db.close();
  }
}
