export interface User {
  id: number;
  name: string;
  email: string;
  whatsapp: string | null;
  created_at: string;
  updated_at: string;
  /** nama role dan permission efektif; kosong/undefined bila BE belum mengirim */
  roles?: string[];
  permissions?: string[];
  is_super_admin?: boolean;
}

export type ProfilePayload = Pick<User, "name" | "email"> & { whatsapp: string };

export interface TokenPair {
  token: string;
  refresh_token: string;
  expires_in: number;
}

export interface ApiResponse<T> {
  status: string;
  data: T;
}
