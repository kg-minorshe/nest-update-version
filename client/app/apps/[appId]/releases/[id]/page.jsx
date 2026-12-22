import styles from './page.module.scss';

import { notFound } from 'next/navigation';
import Link from 'next/link';
import { api, getApp } from '../../../../../lib/api';
import { appPath, formatDate, platformName } from '../../../../../lib/format';
import PageHeading from '../../../../../components/page-heading';
import { ArchiveBadge, MandatoryBadge } from '../../../../../components/badges';

export default async function ReleasePage({ params }) {
  const { appId, id } = await params;
  const [app, release] = await Promise.all([
    getApp(appId),
    api(`/releases/${encodeURIComponent(id)}`),
  ]);
  if (release.appId !== appId) notFound();
  return (
    <>
      <PageHeading
        title={`Релиз ${release.actualVersionName}`}
        subtitle={`${app.name} · ${platformName[release.platform]}`}
        crumbs={[
          { label: app.name, href: appPath(appId) },
          { label: 'Релизы', href: appPath(appId) },
          { label: release.actualVersionName },
        ]}
        action={{
          href: `${appPath(appId)}/releases/${id}/edit`,
          label: 'Редактировать',
        }}
      />
      <section className={styles.details}>
        <h2>Основные сведения</h2>
        <dl className={styles['details-grid']}>
          <div>
            <dt>Платформа</dt>
            <dd>{platformName[release.platform]}</dd>
          </div>
          <div>
            <dt>Дата релиза</dt>
            <dd>{formatDate(release.releaseDate)}</dd>
          </div>
          <div>
            <dt>Версия</dt>
            <dd>{release.actualVersionName}</dd>
          </div>
          <div>
            <dt>Код версии</dt>
            <dd className={styles['mono']}>{release.actualVersionCode}</dd>
          </div>
          <div>
            <dt>Минимальный код версии</dt>
            <dd>{release.minVersionCode ?? 'Не задан'}</dd>
          </div>
          <div>
            <dt>URL загрузки</dt>
            <dd>
              {release.downloadUrl ? (
                <Link
                  href={release.downloadUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  {release.downloadUrl}
                </Link>
              ) : (
                'Не указан'
              )}
            </dd>
          </div>
          <div>
            <dt>Статус</dt>
            <dd>
              <ArchiveBadge value={release.isArchive} />
            </dd>
          </div>
          <div>
            <dt>Обновление</dt>
            <dd>
              <MandatoryBadge value={release.isMandatory} />
            </dd>
          </div>
          <div>
            <dt>App ID</dt>
            <dd className={styles['mono']}>{release.appId}</dd>
          </div>
          <div>
            <dt>ID релиза</dt>
            <dd className={styles['mono']}>{release.id}</dd>
          </div>
        </dl>
        <div className={styles['description']}>
          <h3>Описание</h3>
          <p>{release.description || 'Не указано'}</p>
        </div>
      </section>
    </>
  );
}
