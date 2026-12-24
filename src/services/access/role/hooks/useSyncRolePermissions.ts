import { keyMatch } from "@lib/swr/useApi";
import useMutation from "@lib/swr/useMutation";
import type { Role } from "../interfaces/role.type";

export default function useSyncRolePermissions() {
  const { send, pending } = useMutation();
  const syncRolePermissions = (id: number, permissionIds: number[]) => send<Role>("put", `/roles/${id}/permissions`, { permission_ids: permissionIds }, keyMatch("/roles"));

  return { syncRolePermissions, pending };
}
