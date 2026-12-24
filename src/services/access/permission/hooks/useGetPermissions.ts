import useApi, { type Params } from "@lib/swr/useApi";
import type { Permission } from "../interfaces/permission.type";

export default function useGetPermissions(params?: Params, enabled = true) {
  return useApi<Permission[]>(enabled ? "/permissions" : null, params);
}
