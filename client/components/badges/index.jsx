import styles from './badges.module.scss';

const statuses = {
  active: 'Активная',
  inactive: 'Неактивная',
  archive: 'Архив',
};

export function StatusBadge({ status }) {
  return (
    <span className={`${styles.badge} ${styles[status]}`}>
      {statuses[status]}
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
