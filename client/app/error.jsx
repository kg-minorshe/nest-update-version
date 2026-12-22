'use client';

import styles from './error.module.scss';
import buttons from '../styles/button.module.scss';

export default function ErrorPage({ reset }) {
  return (
    <div className={styles['error-page']}>
      <h1>Не удалось загрузить данные</h1>
      <p>Проверьте, что API доступен, и попробуйте ещё раз.</p>
      <button className={buttons.button} onClick={reset}>
        Повторить
      </button>
    </div>
  );
}
