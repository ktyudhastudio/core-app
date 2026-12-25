import useMutation from "@lib/swr/useMutation";
import { keyMatch } from "@lib/swr/useApi";
import { WA_ENDPOINTS } from "../../endpoints";

export default function useMuteChat() {
  const { send, pending } = useMutation();
  const muteChat = (jid: string, durationMs: number | null) => send("post", WA_ENDPOINTS.chat("mute"), { jid, durationMs }, keyMatch("/whatsapp"));

  return { muteChat, pending };
}
