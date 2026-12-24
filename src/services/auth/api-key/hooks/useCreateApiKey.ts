import { keyMatch } from "@lib/swr/useApi";
import useMutation from "@lib/swr/useMutation";
import type { ApiKeyPayload, CreatedApiKey } from "../interfaces/api-key.type";

export default function useCreateApiKey() {
  const { send, pending } = useMutation();
  const createApiKey = (payload: ApiKeyPayload) => send<CreatedApiKey>("post", "/auth/api-keys", payload, keyMatch("/auth/api-keys"));

  return { createApiKey, pending };
}
