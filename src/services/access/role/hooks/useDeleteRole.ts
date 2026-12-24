import { keyMatch } from "@lib/swr/useApi";
import useMutation from "@lib/swr/useMutation";

export default function useDeleteRole() {
  const { send, pending } = useMutation();
  const deleteRole = (id: number) => send("delete", `/roles/${id}`, undefined, keyMatch("/roles"));

  return { deleteRole, pending };
}
