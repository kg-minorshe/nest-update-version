'use server';

import { redirect } from 'next/navigation';
import { api } from './api';
import { appPath } from './format';
import { revalidatePath } from 'next/cache';

export async function createApp(previousState, formData) {
  try {
    await api('/apps', {
      method: 'POST',
      body: JSON.stringify({
        name: formData.get('name').trim(),
        app_id: formData.get('app_id').trim(),
        ios_store_url: formData.get('ios_store_url').trim() || null,
        android_store_url: formData.get('android_store_url').trim() || null,
        rustore_url: formData.get('rustore_url').trim() || null,
      }),
    });
  } catch (error) {
    return { error: error.message };
  }
  redirect('/');
}

export async function updateApp(id, previousState, formData) {
  try {
    await api(`/apps/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify({
        name: formData.get('name').trim(),
        app_id: formData.get('app_id').trim(),
        ios_store_url: formData.get('ios_store_url').trim() || null,
        android_store_url: formData.get('android_store_url').trim() || null,
        rustore_url: formData.get('rustore_url').trim() || null,
      }),
    });
  } catch (error) {
    return { error: error.message };
  }
  redirect('/');
}

export async function syncStores(appId, platform) {
  return api(
    `/releases/sync-stores?app_id=${encodeURIComponent(appId)}&platform=${encodeURIComponent(platform)}`,
  );
}

export async function deleteApp(id, previousState) {
  try {
    await api(`/apps/${encodeURIComponent(id)}`, { method: 'DELETE' });
  } catch (error) {
    return { error: error.message };
  }
  revalidatePath('/');
  return {};
}

export async function saveRelease(appId, id, previousState, formData) {
  const minVersionCode = formData.get('minVersionCode');
  const body = {
    appId,
    platform: formData.get('platform'),
    actualVersionName: formData.get('actualVersionName').trim(),
    actualVersionCode: Number(formData.get('actualVersionCode')),
    minVersionCode: minVersionCode ? Number(minVersionCode) : null,
    releaseDate: formData.get('releaseDate'),
    downloadUrl: formData.get('downloadUrl').trim() || null,
    description: formData.get('description').trim(),
    status: formData.get('status'),
    isMandatory: formData.has('isMandatory'),
  };

  let release;
  try {
    release = await api(
      id ? `/releases/${encodeURIComponent(id)}` : '/releases',
      {
        method: id ? 'PATCH' : 'POST',
        body: JSON.stringify(body),
      },
    );
  } catch (error) {
    return { error: error.message };
  }
  redirect(`${appPath(appId)}/releases/${release.id}`);
}

export async function changeReleaseStatus(appId, id, previousState, formData) {
  try {
    await api(`/releases/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: formData.get('status') }),
    });
  } catch (error) {
    return { error: error.message };
  }
  revalidatePath(appPath(appId));
  revalidatePath(`${appPath(appId)}/releases/${id}`);
  return {};
}
