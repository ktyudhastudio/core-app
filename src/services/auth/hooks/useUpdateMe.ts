import useMutation from "@lib/swr/useMutation";
import type { ProfilePayload, User } from "../interfaces/auth.type";

export default function useUpdateMe() {
  const { send, pending } = useMutation();
  const updateMe = (payload: ProfilePayload) => send<User>("put", "/auth/me", payload);

  return { updateMe, pending };
}
