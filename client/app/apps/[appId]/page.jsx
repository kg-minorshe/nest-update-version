import { api, getApp } from '../../../lib/api';
import { appPath } from '../../../lib/format';
import PageHeading from '../../../components/page-heading';
import ReleaseList from '../../../components/release-list';

export default async function AppPage({ params }) {
  const { appId } = await params;
  const [app, releases] = await Promise.all([getApp(appId), api('/releases')]);
  return (
    <>
      <PageHeading
        title="Релизы"
        subtitle={`${app.name} · ${app.app_id}`}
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
    </>
  );
}
