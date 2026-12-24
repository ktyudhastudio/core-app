import { keyMatch } from "@lib/swr/useApi";
import useMutation from "@lib/swr/useMutation";
import type { User, UserPayload } from "../interfaces/user.type";

export default function useUpdateUser() {
  const { send, pending } = useMutation();
  const updateUser = (id: number, payload: UserPayload) => send<User>("put", `/users/${id}`, payload, keyMatch("/users"));

  return { updateUser, pending };
}
