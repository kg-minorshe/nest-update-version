export interface CreateAppBody {
  app_id: string;
  name: string;
  ios_store_url?: string | null;
  android_store_url?: string | null;
  rustore_url?: string | null;
}
