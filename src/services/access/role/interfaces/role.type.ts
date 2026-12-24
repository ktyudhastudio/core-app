import type { Permission } from "../../permission/interfaces/permission.type";

export interface Role {
  id: number;
  name: string;
  created_at: string;
  updated_at: string;
  permissions?: Permission[];
}

export interface RolePayload {
  name: string;
}
