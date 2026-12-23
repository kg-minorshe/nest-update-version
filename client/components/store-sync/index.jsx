'use client';

import { useState } from 'react';
import buttons from '../../styles/button.module.scss';
import { syncStores } from '../../lib/actions';
import styles from './store-sync.module.scss';

export function StoreSync({ appId, platform }) {
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  async function run() {
    setPending(true);
    setError('');
    setResult(null);
    try {
      setResult(await syncStores(appId, platform));
    } catch (err) {
      setError(err.message);
    } finally {
      setPending(false);
    }
  }

  return (
    <section className={styles.card}>
      <button
        type="button"
        className={`${buttons.button} ${buttons.primary} ${styles.button}`}
        onClick={run}
        disabled={pending}
      >
        {pending
          ? 'Проверка…'
          : `Проверить ${platform === 'ios' ? 'App Store' : 'Android сторы'}`}
      </button>
      {error && (
        <div className={styles.errors} role="alert">
          <p>{error}</p>
        </div>
      )}
      {result &&
        (platform === 'ios' ? result.ios : result.android || result.rustore) && (
          <div className={styles.results}>
            {platform === 'ios' && result.ios && (
              <p className={styles.result}>
                <span>App Store</span>
                <strong>{result.ios.version}</strong>
              </p>
            )}
            {platform === 'android' && result.android && (
              <p className={styles.result}>
                <span>Google Play</span>
                <strong>{result.android.version}</strong>
              </p>
            )}
            {platform === 'android' && result.rustore && (
              <p className={styles.result}>
                <span>RuStore</span>
                <strong>{result.rustore.version}</strong>
              </p>
            )}
          </div>
        )}
      {result?.errors && Object.keys(result.errors).length > 0 && (
        <div className={styles.errors} role="alert">
          {Object.entries(result.errors).map(([store, message]) => (
            <p key={store}>{store}: {message}</p>
          ))}
        </div>
      )}
    </section>
  );
}
