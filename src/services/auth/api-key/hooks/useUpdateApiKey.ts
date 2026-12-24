import { keyMatch } from "@lib/swr/useApi";
import useMutation from "@lib/swr/useMutation";
import type { ApiKey } from "../interfaces/api-key.type";

/** Hanya label yang bisa diganti */
export default function useUpdateApiKey() {
  const { send, pending } = useMutation();
  const updateApiKey = (id: number, label: string) => send<ApiKey>("put", `/auth/api-keys/${id}`, { label }, keyMatch("/auth/api-keys"));

  return { updateApiKey, pending };
}
