import Link from 'next/link';
import { appPath, formatDate } from '../../lib/format';
import { ArchiveBadge, MandatoryBadge } from '../badges';
import styles from './release-table.module.scss';

export function ReleaseTable({ appId, title, releases }) {
  return (
    <section className={styles.section}>
      <h2>{title}</h2>
      <div className={styles['table-panel']}>
        <table>
          <thead>
            <tr>
              <th>Версия</th>
              <th>Код версии</th>
              <th>Минимальный код версии</th>
              <th>Дата релиза</th>
              <th>Статус</th>
              <th>Обновление</th>
              <th className={styles.actions}>Действия</th>
            </tr>
          </thead>
          <tbody>
            {releases.map((release) => {
              const href = `${appPath(appId)}/releases/${release.id}`;
              return (
                <tr key={release.id}>
                  <td>
                    <Link className={styles.strong} href={href}>
                      {release.actualVersionName}
                    </Link>
                  </td>
                  <td className={styles.mono}>{release.actualVersionCode}</td>
                  <td className={styles.mono}>
                    {release.minVersionCode ?? 'Не задан'}
                  </td>
                  <td>{formatDate(release.releaseDate)}</td>
                  <td>
                    <ArchiveBadge value={release.isArchive} />
                  </td>
                  <td>
                    <MandatoryBadge value={release.isMandatory} />
                  </td>
                  <td className={styles.actions}>
                    <Link href={href}>Открыть</Link>
                    <Link href={`${href}/edit`}>Редактировать</Link>
                  </td>
                </tr>
              );
            })}
            {!releases.length && (
              <tr>
                <td colSpan={7} className={styles.empty}>
                  Релизы не найдены
                </td>
              </tr>
            )}
          </tbody>
        </table>
        <div className={styles['table-footer']}>Всего: {releases.length}</div>
      </div>
    </section>
  );
}
