import styles from './badges.module.scss';

export function ArchiveBadge({ value }) {
  return (
    <span
      className={`${styles.badge} ${value ? styles.archive : styles.active}`}
    >
      {value ? 'В архиве' : 'Активен'}
    </span>
  );
}

export function MandatoryBadge({ value }) {
  return (
    <span
      className={`${styles.badge} ${value ? styles.mandatory : styles.archive}`}
    >
      {value ? 'Обязательное' : 'Необязательное'}
    </span>
  );
}
