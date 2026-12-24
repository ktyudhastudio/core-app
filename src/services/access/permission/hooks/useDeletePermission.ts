import { keyMatch } from "@lib/swr/useApi";
import useMutation from "@lib/swr/useMutation";

export default function useDeletePermission() {
  const { send, pending } = useMutation();
  const deletePermission = (id: number) => send("delete", `/permissions/${id}`, undefined, keyMatch("/permissions"));

  return { deletePermission, pending };
}
