import useMutation from "@lib/swr/useMutation";
import { keyMatch } from "@lib/swr/useApi";
import type { Broadcast, BroadcastPayload } from "../interfaces/broadcast.type";

export default function useSendBroadcast() {
  const { send, pending } = useMutation();
  const sendBroadcast = (payload: BroadcastPayload) => send<Broadcast>("post", "/whatsapp/broadcasts", payload, keyMatch("/whatsapp"));

  return { sendBroadcast, pending };
}
