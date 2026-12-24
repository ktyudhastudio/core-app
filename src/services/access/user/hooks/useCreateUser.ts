import { keyMatch } from "@lib/swr/useApi";
import useMutation from "@lib/swr/useMutation";
import type { User, UserPayload } from "../interfaces/user.type";

export default function useCreateUser() {
  const { send, pending } = useMutation();
  const createUser = (payload: UserPayload) => send<User>("post", "/users", payload, keyMatch("/users"));

  return { createUser, pending };
}
