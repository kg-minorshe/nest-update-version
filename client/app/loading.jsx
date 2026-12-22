import styles from './loading.module.scss';

export default function Loading() {
  return (
    <p role="status" className={styles['loading']}>
      Загрузка…
    </p>
  );
}
