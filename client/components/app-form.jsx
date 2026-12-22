'use client';

import styles from './app-form.module.scss';
import buttons from '../styles/button.module.scss';

import { useActionState } from 'react';
import Link from 'next/link';
import { createApp } from '../lib/actions';

export default function AppForm() {
  const [state, action, pending] = useActionState(createApp, {});

  return (
    <form action={action} className={styles.form}>
      <div className={styles['form-body']}>
        <label>
          Название *
          <input name="name" placeholder="Например, Жители" required />
        </label>
        <label>
          App ID *
          <input name="app_id" placeholder="Например, ads365" required />
          <small>
            Идентификатор, по которому релизы привязаны к приложению.
          </small>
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
          {pending ? 'Создание…' : 'Создать приложение'}
        </button>
      </div>
    </form>
  );
}
