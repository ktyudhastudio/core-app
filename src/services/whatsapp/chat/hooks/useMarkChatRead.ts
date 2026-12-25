import useMutation from "@lib/swr/useMutation";
import { keyMatch } from "@lib/swr/useApi";
import { WA_ENDPOINTS } from "../../endpoints";
import type { MessageKey } from "../interfaces/chat.type";

export default function useMarkChatRead() {
  const { send, pending } = useMutation();
  const markChatRead = (keys: MessageKey[]) => send("post", WA_ENDPOINTS.chat("read"), { keys }, keyMatch("/whatsapp"));

  return { markChatRead, pending };
}
