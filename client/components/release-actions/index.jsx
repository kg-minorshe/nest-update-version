'use client';

import { useActionState } from 'react';
import Link from 'next/link';
import { changeReleaseStatus } from '../../lib/actions';
import { appPath } from '../../lib/format';
import styles from './release-actions.module.scss';

export function ReleaseActions({ appId, release }) {
  const [state, action, pending] = useActionState(
    changeReleaseStatus.bind(null, appId, release.id),
    {},
  );

  return (
    <form action={action} className={styles.actions}>
      {release.status === 'inactive' && (
        <button name="status" value="active" disabled={pending}>
          Возобновить
        </button>
      )}
      {release.status === 'archive' ? (
        <button name="status" value="inactive" disabled={pending}>
          Восстановить
        </button>
      ) : (
        <button name="status" value="archive" disabled={pending}>
          В архив
        </button>
      )}
      <Link href={`${appPath(appId)}/releases/${release.id}/edit`}>
        Редактировать
      </Link>
      {state.error && (
        <p className={styles.error} role="alert">
          {state.error}
        </p>
      )}
    </form>
  );
}
