'use client';

import styles from './app-form.module.scss';
import buttons from '../../styles/button.module.scss';

import { useActionState } from 'react';
import Link from 'next/link';
import { createApp, updateApp } from '../../lib/actions';

export function AppForm({ app }) {
  const [state, action, pending] = useActionState(
    app ? updateApp.bind(null, app.id) : createApp,
    {},
  );

  return (
    <form action={action} className={styles.form}>
      <div className={styles['form-body']}>
        <label>
          Название *
          <input name="name" defaultValue={app?.name} placeholder="Например, Жители" required />
        </label>
        <label>
          App ID *
          <input name="app_id" defaultValue={app?.app_id} placeholder="Например, ads365" required />
          <small>
            Идентификатор, по которому релизы привязаны к приложению.
          </small>
        </label>
        <label>
          App Store URL
          <input name="ios_store_url" type="url" defaultValue={app?.ios_store_url || ''} placeholder="https://apps.apple.com/.../id..." />
        </label>
        <label>
          Google Play URL
          <input name="android_store_url" type="url" defaultValue={app?.android_store_url || ''} placeholder="https://play.google.com/store/apps/details?id=..." />
        </label>
        <label>
          RuStore URL
          <input name="rustore_url" type="url" defaultValue={app?.rustore_url || ''} placeholder="https://www.rustore.ru/catalog/app/..." />
        </label>
        {state.error && (
          <p className={styles['error-message']} role="alert">
            {state.error}
          </p>
        )}
      </div>
      <div className={styles['form-footer']}>
        <Link className={buttons.button} href="/">
          Отмена
        </Link>
        <button
          className={`${buttons.button} ${buttons.primary}`}
          disabled={pending}
        >
          {pending ? 'Сохранение…' : app ? 'Сохранить приложение' : 'Создать приложение'}
        </button>
      </div>
    </form>
  );
}
