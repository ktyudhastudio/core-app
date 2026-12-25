import useMutation from "@lib/swr/useMutation";
import { keyMatch } from "@lib/swr/useApi";
import { WA_ENDPOINTS } from "../../endpoints";
import type { ParticipantsPayload, JoinRequestAction } from "../interfaces/group.type";

export default function useUpdateJoinRequests() {
  const { send, pending } = useMutation();
  const updateJoinRequests = (jid: string, payload: ParticipantsPayload<JoinRequestAction>) => send("post", WA_ENDPOINTS.groupJoinRequests(jid), payload, keyMatch("/whatsapp"));

  return { updateJoinRequests, pending };
}
