import useMutation from "@lib/swr/useMutation";
import { keyMatch } from "@lib/swr/useApi";
import { WA_ENDPOINTS } from "../../endpoints";

export default function useReconnect() {
  const { send, pending } = useMutation();
  const reconnect = () => send("post", WA_ENDPOINTS.connectionReconnect, keyMatch("/whatsapp"));

  return { reconnect, pending };
}
