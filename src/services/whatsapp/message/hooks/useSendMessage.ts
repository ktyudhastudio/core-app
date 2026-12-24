import useMutation from "@lib/swr/useMutation";
import { keyMatch } from "@lib/swr/useApi";
import type { SendMessagePayload } from "../interfaces/send-message.type";

export default function useSendMessage() {
  const { send, pending } = useMutation();
  const sendMessage = (payload: SendMessagePayload) => send("post", "/whatsapp/messages", payload, keyMatch("/whatsapp/"));

  return { sendMessage, pending };
}
