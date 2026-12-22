import { getApp } from '../../../../../lib/api';
import { appPath } from '../../../../../lib/format';
import { PageHeading } from '../../../../../components/page-heading';
import { ReleaseForm } from '../../../../../components/release-form';

export default async function NewReleasePage({ params }) {
  const { appId } = await params;
  const app = await getApp(appId);
  return (
    <>
      <PageHeading
        title="Новый релиз"
        subtitle={`${app.name} · ${appId}`}
        crumbs={[
          { label: app.name, href: appPath(appId) },
          { label: 'Релизы', href: appPath(appId) },
          { label: 'Новый релиз' },
        ]}
      />
      <ReleaseForm appId={appId} />
    </>
  );
}
