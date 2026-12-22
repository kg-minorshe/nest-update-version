import { Injectable, ConflictException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { ReleasesDatabase } from './releases.database';

@Injectable()
export class AppsRepository {
  constructor(private readonly database: ReleasesDatabase) {}
  private get db() {
    return this.database.db;
  }
  findAll() {
    return this.db
      .prepare(
        'SELECT id, name, app_id, created_at, updated_at FROM applications ORDER BY name',
      )
      .all();
  }

  create(appId: string, name: string) {
    const id = randomUUID();
    const result = this.db
      .prepare(
        'INSERT INTO applications (id, name, app_id) VALUES (?, ?, ?) ON CONFLICT(app_id) DO NOTHING',
      )
      .run(id, name, appId);
    if (result.changes === 0) {
      throw new ConflictException('Приложение уже существует');
    }
    return this.db
      .prepare(
        'SELECT id, name, app_id, created_at, updated_at FROM applications WHERE id = ?',
      )
      .get(id);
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
