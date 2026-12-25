import useMutation from "@lib/swr/useMutation";
import { keyMatch } from "@lib/swr/useApi";
import { WA_ENDPOINTS } from "../../endpoints";
import type { MessageKey } from "../interfaces/compose.type";

export default function useDeleteMessage() {
  const { send, pending } = useMutation();
  const deleteMessage = (jid: string, key: MessageKey) => send("post", WA_ENDPOINTS.messageDelete, { jid, key }, keyMatch("/whatsapp"));

  return { deleteMessage, pending };
}
