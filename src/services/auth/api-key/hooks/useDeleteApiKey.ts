import { keyMatch } from "@lib/swr/useApi";
import useMutation from "@lib/swr/useMutation";

export default function useDeleteApiKey() {
  const { send, pending } = useMutation();
  const deleteApiKey = (id: number) => send("delete", `/auth/api-keys/${id}`, undefined, keyMatch("/auth/api-keys"));

  return { deleteApiKey, pending };
}
