export const platformName = { android: 'Android', ios: 'iOS' };

export function formatDate(value) {
  return new Intl.DateTimeFormat('ru-RU', { timeZone: 'UTC' }).format(
    new Date(value),
  );
}

export function appPath(appId) {
  return `/apps/${encodeURIComponent(appId)}`;
}
