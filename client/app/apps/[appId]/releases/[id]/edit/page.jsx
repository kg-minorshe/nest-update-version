import { notFound } from 'next/navigation';
import { api, getApp } from '../../../../../../lib/api';
import { appPath, platformName } from '../../../../../../lib/format';
import { PageHeading } from '../../../../../../components/page-heading';
import { ReleaseForm } from '../../../../../../components/release-form';

export default async function EditReleasePage({ params }) {
  const { appId, id } = await params;
  const [app, release] = await Promise.all([
    getApp(appId),
    api(`/releases/${encodeURIComponent(id)}`),
  ]);
  if (release.appId !== appId) notFound();
  return (
    <>
      <PageHeading
        title="Редактирование релиза"
        subtitle={`${app.name} · ${platformName[release.platform]} · ${release.actualVersionName}`}
        crumbs={[
          { label: app.name, href: appPath(appId) },
          { label: 'Релизы', href: appPath(appId) },
          { label: 'Редактирование' },
        ]}
      />
      <ReleaseForm appId={appId} release={release} />
    </>
  );
}
