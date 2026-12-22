import styles from './not-found.module.scss';
import buttons from '../styles/button.module.scss';

import Link from 'next/link';

export default function NotFound() {
  return (
    <div className={styles['error-page']}>
      <h1>Страница не найдена</h1>
      <p>Приложение или релиз не существует.</p>
      <Link className={buttons.button} href="/">
        К приложениям
      </Link>
    </div>
  );
}
