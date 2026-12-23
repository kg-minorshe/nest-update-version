import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export interface StoreVersion {
  version: string;
  releaseDate: string;
}

export interface StoreSyncResult {
  ios?: StoreVersion;
  android?: StoreVersion;
  rustore?: StoreVersion;
  errors: Record<string, string>;
}

interface AppStoreLinks {
  iosUrl?: string | null;
  androidUrl?: string | null;
  rustoreUrl?: string | null;
}

@Injectable()
export class StoreParserService {
  constructor(private readonly config: ConfigService) {}

  async parseAll(
    links: AppStoreLinks,
    platform?: 'ios' | 'android',
  ): Promise<StoreSyncResult> {
    const includeIos = platform === undefined || platform === 'ios';
    const includeAndroid = platform === undefined || platform === 'android';
    const promises = [
      includeIos
        ? this.parseIos(links.iosUrl)
        : Promise.reject(new Error('SKIP')),
      includeAndroid
        ? this.parseGoogle(links.androidUrl)
        : Promise.reject(new Error('SKIP')),
      includeAndroid
        ? this.parseRustore(links.rustoreUrl)
        : Promise.reject(new Error('SKIP')),
    ];
    const [ios, android, rustore] = await Promise.allSettled(promises);
    const result: StoreSyncResult = { errors: {} };

    if (ios.status === 'fulfilled') result.ios = ios.value;
    else if (platform !== 'android' && ios.reason instanceof Error && ios.reason.message !== 'SKIP')
      result.errors.ios = this.errorMessage(ios.reason);
    if (android.status === 'fulfilled') result.android = android.value;
    else if (platform !== 'ios' && android.reason instanceof Error && android.reason.message !== 'SKIP')
      result.errors.android = this.errorMessage(android.reason);
    if (rustore.status === 'fulfilled') result.rustore = rustore.value;
    else if (platform !== 'ios' && rustore.reason instanceof Error && rustore.reason.message !== 'SKIP')
      result.errors.rustore = this.errorMessage(rustore.reason);
    return result;
  }

  private async parseIos(url?: string | null): Promise<StoreVersion> {
    const trackId = String(
      this.match(url, /(?:id|apps\/id)(\d+)/i)?.[1] ??
        this.config.get('APPLE_TRACK_ID', '1544030117'),
    );
    const lookupBase =
      this.config.get('APPLE_LOOKUP_URL') ||
      'https://itunes.apple.com/lookup';
    const separator = lookupBase.includes('?') ? '&' : '?';
    const response = await fetch(
      `${lookupBase}${separator}id=${encodeURIComponent(trackId)}&_=${Date.now()}`,
    );
    if (!response.ok) throw new Error(`App Store HTTP ${response.status}`);
    const data = (await response.json()) as {
      results?: Array<{ version?: string; currentVersionReleaseDate?: string }>;
    };
    const app = data.results?.[0];
    if (!app?.version || !app.currentVersionReleaseDate)
      throw new Error('Данные приложения не найдены в ответе App Store');
    return {
      version: app.version,
      releaseDate: app.currentVersionReleaseDate,
    };
  }

  private async parseGoogle(url?: string | null): Promise<StoreVersion> {
    let packageName = String(
      this.match(url, /[?&]id=([^&#]+)/)?.[1] ??
        this.config.get('GOOGLE_PLAY_PACKAGE', 'com.tas.resident'),
    );
    try {
      packageName = decodeURIComponent(packageName);
    } catch {}

    let appUrl = url;
    if (!appUrl) {
      appUrl =
        this.config.get('GOOGLE_PLAY_APP_URL') ||
        `https://play.google.com/store/apps/details?id=${encodeURIComponent(packageName)}&hl=ru&gl=RU`;
    }
    try {
      const parsed = new URL(appUrl);
      if (!parsed.searchParams.has('id'))
        parsed.searchParams.set('id', packageName);
      if (!parsed.searchParams.has('hl'))
        parsed.searchParams.set('hl', 'ru');
      appUrl = parsed.toString();
    } catch {}

    const response = await fetch(appUrl, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
        Cookie: 'CONSENT=YES+cb.20210328-17-p0.en+FX+100',
      },
    });
    if (!response.ok) throw new Error(`Google Play HTTP ${response.status}`);
    const html = await response.text();
    const version =
      html.match(/\[\["(\d+\.\d+\.\d+(?:\.\d+)?)"\]\]/)?.[1] ??
      html.match(/"(\d+\.\d+\.\d+(?:\.\d+)?)"\s*,\s*\[\[\[/)?.[1];
    if (!version) throw new Error('Версия не найдена в HTML Google Play');

    const allDates = [
      ...html.matchAll(
        /"(\d{1,2}\s+[а-яё]+\.?\s+\d{4}\s*г\.?|[A-Z][a-z]{2}\s+\d{1,2},\s+\d{4})"/gi,
      ),
    ].map((item) => item[1]);
    const uniqueDates = [...new Set(allDates)];
    const releaseDate = uniqueDates.length > 1 ? uniqueDates[1] : uniqueDates[0];
    if (!releaseDate)
      throw new Error('Дата обновления не найдена в HTML Google Play');
    return { version, releaseDate };
  }

  private async parseRustore(url?: string | null): Promise<StoreVersion> {
    const packageName = String(
      this.match(url, /\/catalog\/app\/([^/?#]+)/)?.[1] ??
        this.config.get('RUSTORE_PACKAGE', 'com.tas.resident'),
    );
    const configured = this.config.get('RUSTORE_APP_URL');
    const appUrl =
      url ||
      configured ||
      `https://www.rustore.ru/catalog/app/${encodeURIComponent(packageName)}`;
    const response = await fetch(appUrl);
    if (!response.ok) throw new Error(`RuStore HTTP ${response.status}`);
    const html = await response.text();
    const nextData = html.match(
      /<script\b[^>]*id=["']__NEXT_DATA__["'][^>]*>([\s\S]*?)<\/script>/i,
    );
    if (nextData) {
      try {
        const data = JSON.parse(nextData[1]) as unknown;
        const app = this.findApp(data, packageName);
        if (app?.versionName) {
          const releaseDate = app.appVerUpdatedAt ?? app.updatedAt;
          if (releaseDate)
            return { version: app.versionName, releaseDate: String(releaseDate) };
        }
      } catch {}
    }

    const scripts = [
      ...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi),
    ].map((item) => item[1]);
    for (const script of scripts) {
      try {
        const app = this.findApp(JSON.parse(script) as unknown, packageName);
        if (app?.versionName) {
          const releaseDate = app.appVerUpdatedAt ?? app.updatedAt;
          if (releaseDate)
            return { version: app.versionName, releaseDate: String(releaseDate) };
        }
      } catch {}
    }

    const escaped = html.replace(/&quot;/g, '"');
    const versionMatch =
      escaped.match(/\\?"versionName\\?"\s*:\s*\\?"([^"\\]+)/i) ??
      escaped.match(/"versionName"\s*:\s*"([^"]+)"/i);
    const dateMatch =
      escaped.match(
        /\\?"(?:appVerUpdatedAt|updatedAt)\\?"\s*:\s*(?:\\?"([^"\\]+)\\?"|(\d+(?:[.,]\d)?))/i,
      ) ??
      escaped.match(/"(?:appVerUpdatedAt|updatedAt)"\s*:\s*"([^"]+)"/i);
    if (versionMatch) {
      const releaseDate =
        dateMatch?.[1] ??
        dateMatch?.[2] ??
        escaped.match(/\b\d{4}-\d{2}-\d{2}(?:[T\s][^"\\<]*)?/)?.[0];
      if (releaseDate)
        return { version: versionMatch[1], releaseDate };
    }
    throw new Error('Данные приложения не найдены в ответе RuStore');
  }

  private findApp(
    value: unknown,
    packageName: string,
  ): { versionName?: string; appVerUpdatedAt?: unknown; updatedAt?: unknown } | undefined {
    if (!value || typeof value !== 'object') return undefined;
    if (
      'packageName' in value &&
      (value as { packageName?: unknown }).packageName === packageName &&
      'versionName' in value
    )
      return value as {
        versionName?: string;
        appVerUpdatedAt?: unknown;
        updatedAt?: unknown;
      };
    for (const child of Object.values(value)) {
      const found =
        Array.isArray(child) || (child && typeof child === 'object')
          ? this.findApp(child, packageName)
          : undefined;
      if (found) return found;
    }
  }

  private match(url: string | null | undefined, regex: RegExp) {
    return url ? url.match(regex) : null;
  }

  private errorMessage(error: unknown) {
    return error instanceof Error ? error.message : String(error);
  }
}
