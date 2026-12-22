import type { Release, ReleaseInput } from '../../../types/release';
import type { SQLInputValue, SQLOutputValue } from 'node:sqlite';
import { ConflictException, Injectable } from '@nestjs/common';
import { ReleasesDatabase } from './releases.database';
import { AppsRepository } from './apps.repository';

@Injectable()
export class ReleasesRepository {
  private get db() {
    return this.database.db;
  }
  constructor(
    private readonly database: ReleasesDatabase,
    private readonly apps: AppsRepository,
  ) {}

  findAll() {
    return this.db
      .prepare(
        `SELECT id, app_id AS appId, platform, actual_version_name AS actualVersionName, actual_version_code AS actualVersionCode, min_version_code AS minVersionCode, description, release_date AS releaseDate, status, created_at, updated_at, is_mandatory AS isMandatory, download_url AS downloadUrl FROM releases ORDER BY rowid DESC`,
      )
      .all()
      .map(
        (row) =>
          ({
            ...row,
            isArchive: row.status === 'archive',
            isMandatory: Boolean(row.isMandatory),
          }) as Release,
      );
  }

  findOne(id: string) {
    const row = this.db
      .prepare(
        `SELECT id, app_id AS appId, platform, actual_version_name AS actualVersionName, actual_version_code AS actualVersionCode, min_version_code AS minVersionCode, description, release_date AS releaseDate, status, created_at, updated_at, is_mandatory AS isMandatory, download_url AS downloadUrl FROM releases WHERE id = ?`,
      )
      .get(id);
    return row
      ? ({
          ...row,
          isArchive: row.status === 'archive',
          isMandatory: Boolean(row.isMandatory),
        } as Release)
      : undefined;
  }

  findLatest(appId: string, platform: string) {
    const row = this.db
      .prepare(
        `SELECT id, app_id AS appId, platform,
          actual_version_name AS actualVersionName, actual_version_code AS actualVersionCode,
          min_version_code AS minVersionCode, description, release_date AS releaseDate,
          status, created_at, updated_at, is_mandatory AS isMandatory, download_url AS downloadUrl
        FROM releases
        WHERE app_id = ? AND platform = ? AND status = 'active'
        ORDER BY release_date DESC, rowid DESC LIMIT 1`,
      )
      .get(appId, platform);
    return row
      ? ({
          ...row,
          isArchive: row.status === 'archive',
          isMandatory: Boolean(row.isMandatory),
        } as Release)
      : undefined;
  }

  create(data: ReleaseInput) {
    this.write(
      data,
      `INSERT INTO releases (id, app_id, platform, actual_version_name,
      actual_version_code, min_version_code, description, release_date,
      status, is_mandatory, download_url) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [data.id, ...this.values(data)],
    );
    return this.findOne(data.id)!;
  }

  update(id: string, data: ReleaseInput) {
    this.write(
      data,
      `UPDATE releases SET app_id = ?, platform = ?, actual_version_name = ?,
      actual_version_code = ?, min_version_code = ?, description = ?, release_date = ?,
      status = ?, is_mandatory = ?, download_url = ? WHERE id = ?`,
      [...this.values(data), id],
    );
    return this.findOne(data.id)!;
  }

  private values(data: ReleaseInput) {
    return [
      data.appId,
      data.platform,
      data.actualVersionName,
      data.actualVersionCode,
      data.minVersionCode,
      data.description,
      data.releaseDate,
      data.status,
      Number(data.isMandatory),
      data.downloadUrl,
    ];
  }

  private write(data: ReleaseInput, sql: string, values: SQLInputValue[]) {
    this.db.exec('BEGIN IMMEDIATE');
    try {
      const previous = this.findOne(data.id);
      this.apps.createIgnore(data.appId);
      if (data.status === 'active') {
        this.db
          .prepare(
            "UPDATE releases SET status = 'inactive' WHERE app_id = ? AND platform = ? AND id != ? AND status = 'active'",
          )
          .run(data.appId, data.platform, data.id);
      }
      this.db.prepare(sql).run(...values);
      if (
        previous?.status === 'active' &&
        (data.status !== 'active' ||
          previous.appId !== data.appId ||
          previous.platform !== data.platform)
      ) {
        this.db
          .prepare(
            `
          UPDATE releases SET status = 'active' WHERE id = (
            SELECT id FROM releases WHERE app_id = ? AND platform = ? AND id <> ?
              AND status = 'inactive' ORDER BY created_at DESC, rowid DESC LIMIT 1
          ) AND NOT EXISTS (
            SELECT 1 FROM releases WHERE app_id = ? AND platform = ? AND status = 'active'
          )
        `,
          )
          .run(
            previous.appId,
            previous.platform,
            data.id,
            previous.appId,
            previous.platform,
          );
      }
      this.db.exec('COMMIT');
    } catch (error) {
      this.db.exec('ROLLBACK');
      if ((error as { errcode?: number }).errcode === 2067)
        throw new ConflictException('Релиз уже существует');
      throw error;
    }
  }
}
