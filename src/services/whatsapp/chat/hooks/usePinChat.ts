import useMutation from "@lib/swr/useMutation";
import { keyMatch } from "@lib/swr/useApi";
import { WA_ENDPOINTS } from "../../endpoints";

export default function usePinChat() {
  const { send, pending } = useMutation();
  const pinChat = (jid: string, pin: boolean) => send("post", WA_ENDPOINTS.chat("pin"), { jid, pin }, keyMatch("/whatsapp"));

  return { pinChat, pending };
}
