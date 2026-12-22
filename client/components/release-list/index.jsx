'use client';

import { useState } from 'react';
import { ReleaseTable } from '../release-table';
import { platformName } from '../../lib/format';
import styles from './release-list.module.scss';

export function ReleaseList({ appId, releases }) {
  const [status, setStatus] = useState('active');
  const filtered = releases.filter(
    (release) => !status || release.status === status,
  );

  return (
    <>
      <div className={styles.filters}>
        <label>
          Статус
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
          >
            <option value="">Все статусы</option>
            <option value="active">Активные</option>
            <option value="inactive">Неактивные</option>
            <option value="archive">В архиве</option>
          </select>
        </label>
      </div>
      <div className={styles.tables}>
        {Object.entries(platformName).map(([platform, title]) => (
          <ReleaseTable
            key={platform}
            appId={appId}
            title={title}
            releases={filtered
              .filter((release) => release.platform === platform)
              .sort((a, b) => b.actualVersionCode - a.actualVersionCode)}
          />
        ))}
      </div>
    </>
  );
}
