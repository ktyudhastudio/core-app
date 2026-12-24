import { keyMatch } from "@lib/swr/useApi";
import useMutation from "@lib/swr/useMutation";
import type { Permission, PermissionPayload } from "../interfaces/permission.type";

export default function useCreatePermission() {
  const { send, pending } = useMutation();
  const createPermission = (payload: PermissionPayload) => send<Permission>("post", "/permissions", payload, keyMatch("/permissions"));

  return { createPermission, pending };
}
