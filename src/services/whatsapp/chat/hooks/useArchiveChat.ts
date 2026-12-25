import useMutation from "@lib/swr/useMutation";
import { keyMatch } from "@lib/swr/useApi";
import { WA_ENDPOINTS } from "../../endpoints";

export default function useArchiveChat() {
  const { send, pending } = useMutation();
  const archiveChat = (jid: string, archive: boolean) => send("post", WA_ENDPOINTS.chat("archive"), { jid, archive }, keyMatch("/whatsapp"));

  return { archiveChat, pending };
}
