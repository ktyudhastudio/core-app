import useMutation from "@lib/swr/useMutation";
import { keyMatch } from "@lib/swr/useApi";
import { WA_ENDPOINTS } from "../../endpoints";
import type { MessageKey } from "../interfaces/compose.type";

export default function usePinMessage() {
  const { send, pending } = useMutation();
  const pinMessage = (jid: string, key: MessageKey, pin: boolean, durationSeconds?: number) => send("post", pin ? WA_ENDPOINTS.social("pin") : WA_ENDPOINTS.social("unpin"), pin ? { jid, key, durationSeconds } : { jid, key }, keyMatch("/whatsapp"));

  return { pinMessage, pending };
}
