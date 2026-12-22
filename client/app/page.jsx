import { api } from '../lib/api';
import { PageHeading } from '../components/page-heading';
import { AppList } from '../components/app-list';

export default async function Home() {
  const apps = await api('/apps');
  return (
    <>
      <PageHeading
        title="Приложения"
        subtitle="Список приложений и доступ к их релизам."
        action={{ href: '/apps/new', label: '+ Новое приложение' }}
      />
      <AppList apps={apps} />
    </>
  );
}
