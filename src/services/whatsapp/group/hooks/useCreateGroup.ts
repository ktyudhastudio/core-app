import useMutation from "@lib/swr/useMutation";
import { keyMatch } from "@lib/swr/useApi";
import { WA_ENDPOINTS } from "../../endpoints";
import type { CreateGroupPayload } from "../interfaces/group.type";

export default function useCreateGroup() {
  const { send, pending } = useMutation();
  const createGroup = (payload: CreateGroupPayload) => send("post", WA_ENDPOINTS.groups, payload, keyMatch("/whatsapp"));

  return { createGroup, pending };
}
