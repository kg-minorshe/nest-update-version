import { PageHeading } from '../../../components/page-heading';
import { AppForm } from '../../../components/app-form';

export default function NewAppPage() {
  return (
    <>
      <PageHeading
        title="Новое приложение"
        subtitle="Укажите название и идентификатор приложения."
        crumbs={[{ label: 'Новое приложение' }]}
      />
      <AppForm />
    </>
  );
}
