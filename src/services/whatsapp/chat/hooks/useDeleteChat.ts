import useMutation from "@lib/swr/useMutation";
import { keyMatch } from "@lib/swr/useApi";
import { WA_ENDPOINTS } from "../../endpoints";

export default function useDeleteChat() {
  const { send, pending } = useMutation();
  const deleteChat = (jid: string, lastMessageTimestamp: number) => send("post", WA_ENDPOINTS.chat("delete"), { jid, lastMessageTimestamp }, keyMatch("/whatsapp"));

  return { deleteChat, pending };
}
