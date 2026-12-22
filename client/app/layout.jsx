import styles from './layout.module.scss';

import Link from 'next/link';
import './reset.scss';

export const metadata = {
  title: 'Управление приложениями',
  description: 'Приложения и релизы',
};
export const dynamic = 'force-dynamic';

export default function RootLayout({ children }) {
  return (
    <html lang="ru">
      <body>
        <header className={styles['header']}>
          <nav className={styles['navigation']} aria-label="Главная навигация">
            <Link className={styles['brand']} href="/">
              <img src="/assets/images/logo.svg" alt="Лого АДС365" />
            </Link>
          </nav>
        </header>
        <main className={styles.main}>{children}</main>
      </body>
    </html>
  );
}
