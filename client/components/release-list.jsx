'use client';

import styles from './release-list.module.scss';

import { useState } from 'react';
import Link from 'next/link';
import { appPath, formatDate, platformName } from '../lib/format';
import { ArchiveBadge, MandatoryBadge } from './badges';

export default function ReleaseList({ appId, releases }) {
  const [platform, setPlatform] = useState('');
  const [status, setStatus] = useState('');
  const filtered = releases.filter(
    (release) =>
      (!platform || release.platform === platform) &&
      (!status || release.isArchive === (status === 'archive')),
  );

  return (
    <>
      <div className={styles['filters']}>
        <label>
          Платформа
          <select
            value={platform}
            onChange={(event) => setPlatform(event.target.value)}
          >
            <option value="">Все платформы</option>
            <option value="android">Android</option>
            <option value="ios">iOS</option>
          </select>
        </label>
        <label>
          Статус
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
          >
            <option value="">Все статусы</option>
            <option value="active">Активные</option>
            <option value="archive">В архиве</option>
          </select>
        </label>
      </div>
      <div className={styles['table-panel']}>
        <table>
          <thead>
            <tr>
              <th>Версия</th>
              <th>Код версии</th>
              <th>Платформа</th>
              <th>Дата релиза</th>
              <th>Статус</th>
              <th>Обновление</th>
              <th className={styles['actions']}>Действия</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((release) => {
              const href = `${appPath(appId)}/releases/${release.id}`;
              return (
                <tr key={release.id}>
                  <td>
                    <Link className={styles['strong']} href={href}>
                      {release.actualVersionName}
                    </Link>
                  </td>
                  <td className={styles['mono']}>
                    {release.actualVersionCode}
                  </td>
                  <td>{platformName[release.platform]}</td>
                  <td>{formatDate(release.releaseDate)}</td>
                  <td>
                    <ArchiveBadge value={release.isArchive} />
                  </td>
                  <td>
                    <MandatoryBadge value={release.isMandatory} />
                  </td>
                  <td className={styles['actions']}>
                    <Link href={href}>Открыть</Link>
                    <Link href={`${href}/edit`}>Редактировать</Link>
                  </td>
                </tr>
              );
            })}
            {!filtered.length && (
              <tr>
                <td colSpan={7} className={styles['empty']}>
                  {releases.length
                    ? 'Релизы не найдены'
                    : 'У приложения пока нет релизов.'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
        <div className={styles['table-footer']}>Всего: {filtered.length}</div>
      </div>
    </>
  );
}
