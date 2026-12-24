import useApi, { type Params } from "@lib/swr/useApi";
import type { User } from "../interfaces/user.type";

export default function useGetUsers(params?: Params, enabled = true) {
  return useApi<User[]>(enabled ? "/users" : null, params);
}
