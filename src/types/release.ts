export interface CreateReleaseBody {
  appId: string;
  platform: 'android' | 'ios';
  actualVersionName: string;
  actualVersionCode: number;
  minVersionCode?: number | null;
  description?: string;
  releaseDate?: string;
  isArchive?: boolean;
  isMandatory?: boolean;
  downloadUrl?: string | null;
}

export interface Release extends Required<CreateReleaseBody> {
  id: string;
}
