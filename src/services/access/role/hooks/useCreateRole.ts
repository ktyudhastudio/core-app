import { keyMatch } from "@lib/swr/useApi";
import useMutation from "@lib/swr/useMutation";
import type { Role, RolePayload } from "../interfaces/role.type";

export default function useCreateRole() {
  const { send, pending } = useMutation();
  const createRole = (payload: RolePayload) => send<Role>("post", "/roles", payload, keyMatch("/roles"));

  return { createRole, pending };
}
