import { keyMatch } from "@lib/swr/useApi";
import useMutation from "@lib/swr/useMutation";
import type { User } from "../interfaces/user.type";

export default function useSyncUserRoles() {
  const { send, pending } = useMutation();
  const syncUserRoles = (id: number, roleIds: number[]) => send<User>("put", `/users/${id}/roles`, { role_ids: roleIds }, keyMatch("/users"));

  return { syncUserRoles, pending };
}
