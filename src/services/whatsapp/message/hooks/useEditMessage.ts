import useMutation from "@lib/swr/useMutation";
import { keyMatch } from "@lib/swr/useApi";
import { WA_ENDPOINTS } from "../../endpoints";
import type { MessageKey } from "../interfaces/compose.type";

export default function useEditMessage() {
  const { send, pending } = useMutation();
  const editMessage = (jid: string, key: MessageKey, text: string) => send("post", WA_ENDPOINTS.messageEdit, { jid, key, text }, keyMatch("/whatsapp"));

  return { editMessage, pending };
}
