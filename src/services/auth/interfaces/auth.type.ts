export interface User {
  id: number;
  name: string;
  email: string;
  whatsapp: string | null;
  created_at: string;
  updated_at: string;
}

export interface TokenPair {
  token: string;
  refresh_token: string;
  expires_in: number;
}

export interface ApiResponse<T> {
  status: string;
  data: T;
}
