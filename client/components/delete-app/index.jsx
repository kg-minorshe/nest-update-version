'use client';

import { useActionState } from 'react';
import { deleteApp } from '../../lib/actions';
import styles from './delete-app.module.scss';

export function DeleteApp({ app }) {
  const [state, action, pending] = useActionState(
    deleteApp.bind(null, app.id),
    {},
  );

  function confirmDelete(event) {
    if (!window.confirm(`Удалить приложение «${app.name}» и все его релизы?`)) {
      event.preventDefault();
    }
  }

  return (
    <form action={action} className={styles.form} onSubmit={confirmDelete}>
      <button disabled={pending}>{pending ? 'Удаление…' : 'Удалить'}</button>
      {state.error && (
        <p className={styles.error} role="alert">
          {state.error}
        </p>
      )}
    </form>
  );
}
