import useMutation from "@lib/swr/useMutation";
import { keyMatch } from "@lib/swr/useApi";
import { WA_ENDPOINTS } from "../../endpoints";
import type { ParticipantsPayload } from "../interfaces/group.type";

export default function useUpdateParticipants() {
  const { send, pending } = useMutation();
  const updateParticipants = (jid: string, payload: ParticipantsPayload) => send("post", WA_ENDPOINTS.groupParticipants(jid), payload, keyMatch("/whatsapp"));

  return { updateParticipants, pending };
}
