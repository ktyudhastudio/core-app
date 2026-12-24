import { keyMatch } from "@lib/swr/useApi";
import useMutation from "@lib/swr/useMutation";

export default function useDeleteUser() {
  const { send, pending } = useMutation();
  const deleteUser = (id: number) => send("delete", `/users/${id}`, undefined, keyMatch("/users"));

  return { deleteUser, pending };
}
