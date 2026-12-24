import { keyMatch } from "@lib/swr/useApi";
import useMutation from "@lib/swr/useMutation";
import type { Role, RolePayload } from "../interfaces/role.type";

export default function useUpdateRole() {
  const { send, pending } = useMutation();
  const updateRole = (id: number, payload: RolePayload) => send<Role>("put", `/roles/${id}`, payload, keyMatch("/roles"));

  return { updateRole, pending };
}
