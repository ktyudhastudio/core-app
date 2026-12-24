import useApi, { type Params } from "@lib/swr/useApi";
import type { Role } from "../interfaces/role.type";

export default function useGetRoles(params?: Params, enabled = true) {
  return useApi<Role[]>(enabled ? "/roles" : null, params);
}
