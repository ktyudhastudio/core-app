import useMutation from "@lib/swr/useMutation";
import { keyMatch } from "@lib/swr/useApi";
import { WA_ENDPOINTS } from "../../endpoints";
import type { PollPayload } from "../interfaces/compose.type";

export default function useSendPoll() {
  const { send, pending } = useMutation();
  const sendPoll = (jid: string, poll: PollPayload) => send("post", WA_ENDPOINTS.messagePoll, { jid, poll }, keyMatch("/whatsapp"));

  return { sendPoll, pending };
}
