import { api, getApp } from '../../../lib/api';
import { appPath } from '../../../lib/format';
import { PageHeading } from '../../../components/page-heading';
import { ReleaseList } from '../../../components/release-list';
import { StoreSync } from '../../../components/store-sync';
import styles from './page.module.scss';

export default async function AppPage({ params }) {
  const { appId } = await params;
  const [app, releases] = await Promise.all([getApp(appId), api('/releases')]);
  return (
    <>
      <PageHeading
        title="Релизы"
        crumbs={[{ label: app.name }]}
        action={{
          href: `${appPath(appId)}/releases/new`,
          label: '+ Новый релиз',
        }}
      />
      <ReleaseList
        appId={appId}
        releases={releases.filter((release) => release.appId === appId)}
      />
      <section className={styles.stores}>
        <h2>Актуальные версии в сторах</h2>
        <div className={styles['stores-grid']}>
          <StoreSync appId={appId} platform="ios" />
          <StoreSync appId={appId} platform="android" />
        </div>
      </section>
    </>
  );
}
