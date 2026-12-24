import useApi, { type Params } from "@lib/swr/useApi";
import type { ApiKey } from "../interfaces/api-key.type";

export default function useGetApiKeys(params?: Params, enabled = true) {
  return useApi<ApiKey[]>(enabled ? "/auth/api-keys" : null, params);
}
