import { keyMatch } from "@lib/swr/useApi";
import useMutation from "@lib/swr/useMutation";
import type { Permission, PermissionPayload } from "../interfaces/permission.type";

export default function useUpdatePermission() {
  const { send, pending } = useMutation();
  const updatePermission = (id: number, payload: PermissionPayload) => send<Permission>("put", `/permissions/${id}`, payload, keyMatch("/permissions"));

  return { updatePermission, pending };
}
