import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { mkdirSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';

@Injectable()
export class ReleasesRepository implements OnModuleDestroy {
  private db;

  constructor() {
    mkdirSync('data', { recursive: true });
    this.db = new DatabaseSync('data/releases.sqlite');
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS releases (
        id TEXT PRIMARY KEY,
        appId TEXT NOT NULL,
        platform TEXT NOT NULL,
        versionName TEXT NOT NULL,
        versionCode INTEGER NOT NULL,
        description TEXT NOT NULL,
        releaseDate TEXT NOT NULL,
        isMandatory INTEGER NOT NULL,
        downloadUrl TEXT
      )
    `);
  }

  findAll(): any[] {
    return this.db
      .prepare('SELECT * FROM releases')
      .all()
      .map((row) => {
        return { ...row, isMandatory: Boolean(row.isMandatory) };
      });
  }

  findOne(id: string): any {
    const row = this.db.prepare('SELECT * FROM releases WHERE id = ?').get(id);
    return row ? { ...row, isMandatory: Boolean(row.isMandatory) } : undefined;
  }

  create(data: any) {
    this.db
      .prepare(
        `
      INSERT INTO releases
      (id, appId, platform, versionName, versionCode, description, releaseDate, isMandatory, downloadUrl)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `,
      )
      .run(
        data.id,
        data.appId,
        data.platform,
        data.versionName,
        data.versionCode,
        data.description,
        data.releaseDate,
        Number(data.isMandatory),
        data.downloadUrl,
      );
    return this.findOne(data.id);
  }

  update(id: string, data: any) {
    this.db
      .prepare(
        `
      UPDATE releases SET appId = ?, platform = ?, versionName = ?, versionCode = ?,
      description = ?, releaseDate = ?, isMandatory = ?, downloadUrl = ? WHERE id = ?
    `,
      )
      .run(
        data.appId,
        data.platform,
        data.versionName,
        data.versionCode,
        data.description,
        data.releaseDate,
        Number(data.isMandatory),
        data.downloadUrl,
        id,
      );
    return this.findOne(id);
  }

  remove(id: string) {
    const release = this.findOne(id);
    this.db.prepare('DELETE FROM releases WHERE id = ?').run(id);
    return release;
  }

  onModuleDestroy() {
    this.db.close();
  }
}
