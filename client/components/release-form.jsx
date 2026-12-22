'use client';

import styles from './release-form.module.scss';
import buttons from '../styles/button.module.scss';

import { useActionState, useState } from 'react';
import Link from 'next/link';
import { saveRelease } from '../lib/actions';
import { appPath } from '../lib/format';

export default function ReleaseForm({ appId, release = {} }) {
  const [state, action, pending] = useActionState(
    saveRelease.bind(null, appId, release.id),
    {},
  );
  const [minimum, setMinimum] = useState(release.minVersionCode ?? '');
  const [mandatory, setMandatory] = useState(release.isMandatory ?? false);
  const back = release.id
    ? `${appPath(appId)}/releases/${release.id}`
    : appPath(appId);

  return (
    <form action={action} className={styles.form}>
      <div className={styles['form-body']}>
        <div className={styles['form-grid']}>
          <label>
            Платформа *
            <select
              name="platform"
              defaultValue={release.platform || ''}
              required
            >
              <option value="" disabled>
                Выберите платформу
              </option>
              <option value="android">Android</option>
              <option value="ios">iOS</option>
            </select>
          </label>
          <label>
            Дата релиза *
            <input
              name="releaseDate"
              type="date"
              defaultValue={
                release.releaseDate || new Date().toISOString().slice(0, 10)
              }
              required
            />
          </label>
          <label>
            App ID
            <input value={appId} readOnly className={styles['mono']} />
          </label>
          <label>
            Версия *
            <input
              name="actualVersionName"
              defaultValue={release.actualVersionName}
              placeholder="Например, 1.8.7"
              required
            />
          </label>
          <label>
            Код версии *
            <input
              name="actualVersionCode"
              type="number"
              min="1"
              step="1"
              defaultValue={release.actualVersionCode}
              placeholder="Например, 10807"
              required
            />
          </label>
          <label>
            Минимальный код версии
            <input
              name="minVersionCode"
              type="number"
              min="0"
              step="1"
              value={minimum}
              onChange={(event) => setMinimum(event.target.value)}
              placeholder="Не задан"
            />
          </label>
          <label className={styles['full-width']}>
            URL загрузки
            <input
              name="downloadUrl"
              type="url"
              defaultValue={release.downloadUrl || ''}
              placeholder="Не указан"
            />
          </label>
          <label className={styles['full-width']}>
            Описание
            <textarea
              name="description"
              defaultValue={release.description}
              placeholder="Что изменилось в этой версии?"
              rows={3}
            />
          </label>
        </div>
        <div className={styles['checkboxes']}>
          <label>
            <input
              name="isArchive"
              type="checkbox"
              defaultChecked={release.isArchive}
            />
            В архиве
          </label>
          <label>
            <input
              name="isMandatory"
              type="checkbox"
              checked={Boolean(minimum) || mandatory}
              disabled={Boolean(minimum)}
              onChange={(event) => setMandatory(event.target.checked)}
            />
            Обязательное обновление
          </label>
        </div>
        {minimum && (
          <small>При заданном минимальном коде обновление обязательно.</small>
        )}
        {state.error && (
          <p className={styles['error-message']} role="alert">
            {state.error}
          </p>
        )}
      </div>
      <div className={styles['form-footer']}>
        <Link className={buttons.button} href={back}>
          Отмена
        </Link>
        <button
          className={`${buttons.button} ${buttons.primary}`}
          disabled={pending}
        >
          {pending
            ? 'Сохранение…'
            : release.id
              ? 'Сохранить изменения'
              : 'Создать релиз'}
        </button>
      </div>
    </form>
  );
}
