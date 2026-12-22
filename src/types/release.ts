export type ReleaseStatus = 'active' | 'inactive' | 'archive';

export interface CreateReleaseBody {
  appId: string;
  platform: 'android' | 'ios';
  actualVersionName: string;
  actualVersionCode: number;
  minVersionCode?: number | null;
  description?: string;
  releaseDate?: string;
  isArchive?: boolean;
  status?: ReleaseStatus;
  isMandatory?: boolean;
  downloadUrl?: string | null;
}

export interface Release extends Required<
  Omit<CreateReleaseBody, 'isArchive'>
> {
  id: string;
  isArchive: boolean;
  created_at: string;
  updated_at: string;
}

export type ReleaseInput = Required<Omit<CreateReleaseBody, 'isArchive'>> & {
  id: string;
};
