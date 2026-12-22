import type { Release } from '../../../types/release';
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
        `SELECT id, app_id AS appId, platform, actual_version_name AS actualVersionName, actual_version_code AS actualVersionCode, min_version_code AS minVersionCode, description, release_date AS releaseDate, is_archive AS isArchive, is_mandatory AS isMandatory, download_url AS downloadUrl FROM releases ORDER BY rowid DESC`,
      )
      .all()
      .map(
        (row) =>
          ({
            ...row,
            isArchive: Boolean(row.isArchive),
            isMandatory: Boolean(row.isMandatory),
          }) as Release,
      );
  }

  findOne(id: string) {
    const row = this.db
      .prepare(
        `SELECT id, app_id AS appId, platform, actual_version_name AS actualVersionName, actual_version_code AS actualVersionCode, min_version_code AS minVersionCode, description, release_date AS releaseDate, is_archive AS isArchive, is_mandatory AS isMandatory, download_url AS downloadUrl FROM releases WHERE id = ?`,
      )
      .get(id);
    return row
      ? ({
          ...row,
          isArchive: Boolean(row.isArchive),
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
          is_archive AS isArchive, is_mandatory AS isMandatory, download_url AS downloadUrl
        FROM releases
        WHERE app_id = ? AND platform = ? AND is_archive = 0
        ORDER BY release_date DESC, rowid DESC LIMIT 1`,
      )
      .get(appId, platform);
    return row
      ? ({
          ...row,
          isArchive: Boolean(row.isArchive),
          isMandatory: Boolean(row.isMandatory),
        } as Release)
      : undefined;
  }

  private values(data: Release) {
    return [
      data.appId,
      data.platform,
      data.actualVersionName,
      data.actualVersionCode,
      data.minVersionCode,
      data.description,
      data.releaseDate,
      Number(data.isArchive),
      Number(data.isMandatory),
      data.downloadUrl,
    ];
  }

  private write(data: Release, sql: string, values: SQLInputValue[]) {
    this.db.exec('BEGIN IMMEDIATE');
    try {
      this.apps.createIgnore(data.appId);
      if (!data.isArchive) {
        this.db
          .prepare(
            'UPDATE releases SET is_archive = 1 WHERE app_id = ? AND platform = ? AND id <> ? AND is_archive = 0',
          )
          .run(data.appId, data.platform, data.id);
      }
      this.db.prepare(sql).run(...values);
      this.db.exec('COMMIT');
    } catch (error) {
      this.db.exec('ROLLBACK');
      if ((error as { errcode?: number }).errcode === 2067)
        throw new ConflictException('Релиз уже существует');
      throw error;
    }
  }

  create(data: Release) {
    this.write(
      data,
      `INSERT INTO releases (id, app_id, platform, actual_version_name,
      actual_version_code, min_version_code, description, release_date,
      is_archive, is_mandatory, download_url) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [data.id, ...this.values(data)],
    );
    return data;
  }

  update(id: string, data: Release) {
    this.write(
      data,
      `UPDATE releases SET app_id = ?, platform = ?, actual_version_name = ?,
      actual_version_code = ?, min_version_code = ?, description = ?, release_date = ?,
      is_archive = ?, is_mandatory = ?, download_url = ? WHERE id = ?`,
      [...this.values(data), id],
    );
    return data;
  }
}
