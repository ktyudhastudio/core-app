export interface ApiKey {
  id: number;
  label: string | null;
  persistent: boolean;
  expires_at: string | null;
  created_at: string;
  /** terakhir dipakai untuk autentikasi; null jika belum pernah */
  last_used_at?: string | null;
}

/** Token hanya dikembalikan sekali, saat kunci dibuat */
export interface CreatedApiKey extends ApiKey {
  token: string;
}

export interface ApiKeyPayload {
  label: string;
  expires_in_days?: number;
  persistent?: boolean;
}
