import type { Role } from "../../role/interfaces/role.type";

export interface User {
  id: number;
  name: string;
  email: string;
  whatsapp: string | null;
  email_verified_at: string | null;
  created_at: string;
  roles?: Role[];
}

export interface UserPayload {
  name: string;
  email: string;
  whatsapp: string;
}
