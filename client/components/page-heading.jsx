import styles from './page-heading.module.scss';
import buttons from '../styles/button.module.scss';

import Link from 'next/link';

export default function PageHeading({ title, subtitle, crumbs = [], action }) {
  return (
    <>
      {crumbs.length > 0 && (
        <nav className={styles['breadcrumbs']} aria-label="Хлебные крошки">
          <Link href="/">Приложения</Link>
          {crumbs.map((crumb, index) => (
            <span className={styles['crumb']} key={index}>
              <span aria-hidden="true">›</span>
              {crumb.href ? (
                <Link href={crumb.href}>{crumb.label}</Link>
              ) : (
                <span aria-current="page">{crumb.label}</span>
              )}
            </span>
          ))}
        </nav>
      )}
      <div className={styles['page-heading']}>
        <div>
          <h1>{title}</h1>
          <p>{subtitle}</p>
        </div>
        {action && (
          <Link
            className={`${buttons.button} ${buttons.primary}`}
            href={action.href}
          >
            {action.label}
          </Link>
        )}
      </div>
    </>
  );
}
