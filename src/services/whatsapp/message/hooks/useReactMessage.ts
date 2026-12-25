import useMutation from "@lib/swr/useMutation";
import { keyMatch } from "@lib/swr/useApi";
import { WA_ENDPOINTS } from "../../endpoints";
import type { MessageKey } from "../interfaces/compose.type";

export default function useReactMessage() {
  const { send, pending } = useMutation();
  const reactMessage = (jid: string, key: MessageKey, emoji: string) => send("post", WA_ENDPOINTS.social("react"), { jid, key, emoji }, keyMatch("/whatsapp"));

  return { reactMessage, pending };
}
