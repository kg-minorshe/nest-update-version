import { Injectable, ConflictException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { ReleasesDatabase } from './releases.database';
import type { CreateAppBody } from '../../../types/app';

@Injectable()
export class AppsRepository {
  constructor(private readonly database: ReleasesDatabase) {}
  private get db() {
    return this.database.db;
  }
  findAll() {
    return this.db
      .prepare(
        'SELECT id, name, app_id, ios_store_url, android_store_url, rustore_url, created_at, updated_at FROM applications ORDER BY name',
      )
      .all();
  }

  findOne(id: string) {
    return this.db
      .prepare(
        'SELECT id, name, app_id, ios_store_url, android_store_url, rustore_url, created_at, updated_at FROM applications WHERE id = ?',
      )
      .get(id);
  }

  findByAppId(appId: string) {
    return this.db
      .prepare(
        'SELECT id, name, app_id, ios_store_url, android_store_url, rustore_url, created_at, updated_at FROM applications WHERE app_id = ?',
      )
      .get(appId);
  }

  create(appId: string, name: string, urls: CreateAppBody) {
    const id = randomUUID();
    const result = this.db
      .prepare(
        'INSERT INTO applications (id, name, app_id, ios_store_url, android_store_url, rustore_url) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT(app_id) DO NOTHING',
      )
      .run(
        id,
        name,
        appId,
        urls.ios_store_url ?? null,
        urls.android_store_url ?? null,
        urls.rustore_url ?? null,
      );
    if (result.changes === 0) {
      throw new ConflictException('Приложение уже существует');
    }
    return this.db
      .prepare(
        'SELECT id, name, app_id, ios_store_url, android_store_url, rustore_url, created_at, updated_at FROM applications WHERE id = ?',
      )
      .get(id);
  }

  update(id: string, body: CreateAppBody) {
    this.db
      .prepare(
        'UPDATE applications SET name = ?, app_id = ?, ios_store_url = ?, android_store_url = ?, rustore_url = ? WHERE id = ?',
      )
      .run(
        body.name.trim(),
        body.app_id.trim(),
        body.ios_store_url ?? null,
        body.android_store_url ?? null,
        body.rustore_url ?? null,
        id,
      );
    return this.findOne(id);
  }

  remove(id: string) {
    return this.db
      .prepare('DELETE FROM applications WHERE id = ? RETURNING id')
      .get(id);
  }

  createIgnore(appId: string) {
    this.db
      .prepare(
        'INSERT OR IGNORE INTO applications (id, name, app_id) VALUES (?, ?, ?)',
      )
      .run(randomUUID(), appId, appId);
  }
}
