'use client';

import styles from './app-list.module.scss';

import { useState } from 'react';
import Link from 'next/link';
import { appPath } from '../../lib/format';
import { DeleteApp } from '../delete-app';

export function AppList({ apps }) {
  const [search, setSearch] = useState('');
  const query = search.trim().toLowerCase();
  const filtered = apps.filter((app) =>
    `${app.name} ${app.app_id}`.toLowerCase().includes(query),
  );

  return (
    <>
      <div className={styles['filters']}>
        <label className={styles['search']}>
          Поиск
          <input
            type="search"
            placeholder="Название или App ID"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </label>
      </div>
      <div className={styles['table-panel']}>
        <table>
          <thead>
            <tr>
              <th>Название</th>
              <th>App ID</th>
              <th className={styles['actions']}>Действия</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((app) => (
              <tr key={app.id}>
                <td>
                  <Link className={styles['strong']} href={appPath(app.app_id)}>
                    {app.name}
                  </Link>
                </td>
                <td className={styles['mono']}>{app.app_id}</td>
                <td className={styles['actions']}>
                  <Link href={`${appPath(app.app_id)}/edit`}>Редактировать</Link>
                  <DeleteApp app={app} />
                </td>
              </tr>
            ))}
            {!filtered.length && (
              <tr>
                <td colSpan={3} className={styles['empty']}>
                  {apps.length
                    ? 'Приложения не найдены'
                    : 'Пока нет приложений. Создайте первое приложение.'}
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
