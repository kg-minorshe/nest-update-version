import { getApp } from '../../../../lib/api';
import { AppForm } from '../../../../components/app-form';
import { PageHeading } from '../../../../components/page-heading';

export default async function EditAppPage({ params }) {
  const { appId } = await params;
  const app = await getApp(appId);
  return (
    <>
      <PageHeading
        title="Редактирование приложения"
        crumbs={[{ label: app.name, href: `/apps/${encodeURIComponent(appId)}` }]}
      />
      <AppForm app={app} />
    </>
  );
}
