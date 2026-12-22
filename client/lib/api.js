import { notFound } from 'next/navigation';

export async function api(path, options = {}) {
  const response = await fetch(
    `${process.env.API_URL || 'http://127.0.0.1:7015'}${path}`,
    {
      cache: 'no-store',
      ...options,
      headers: {
        ...(options.body && { 'Content-Type': 'application/json' }),
        ...options.headers,
      },
    },
  );

  if (response.status === 404) notFound();
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Не удалось выполнить запрос');
  }

  return response.json();
}

export async function getApp(appId) {
  const apps = await api('/apps');
  const app = apps.find((item) => item.app_id === appId);
  if (!app) notFound();
  return app;
}
