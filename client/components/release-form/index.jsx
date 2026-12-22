'use client';

import styles from './release-form.module.scss';
import buttons from '../../styles/button.module.scss';

import { useActionState } from 'react';
import Link from 'next/link';
import { saveRelease } from '../../lib/actions';
import { appPath } from '../../lib/format';

export function ReleaseForm({ appId, release = {} }) {
  const [state, action, pending] = useActionState(
    saveRelease.bind(null, appId, release.id),
    {},
  );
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
              defaultValue={release.minVersionCode ?? ''}
              placeholder="Не задан"
            />
            <small>Обновление обязательно для версий ниже этого кода.</small>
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
          <label>
            Статус
            <select name="status" defaultValue={release.status || 'active'}>
              <option value="active">Активная</option>
              <option value="inactive">Неактивная</option>
              <option value="archive">Архив</option>
            </select>
          </label>
        </div>
        <div className={styles['checkboxes']}>
          <label>
            <input
              name="isMandatory"
              type="checkbox"
              defaultChecked={release.isMandatory}
            />
            Обязательное обновление
          </label>
        </div>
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
