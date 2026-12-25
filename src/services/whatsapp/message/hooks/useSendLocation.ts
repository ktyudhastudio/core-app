import useMutation from "@lib/swr/useMutation";
import { keyMatch } from "@lib/swr/useApi";
import { WA_ENDPOINTS } from "../../endpoints";

export default function useSendLocation() {
  const { send, pending } = useMutation();
  const sendLocation = (jid: string, latitude: number, longitude: number) => send("post", WA_ENDPOINTS.social("location"), { jid, latitude, longitude }, keyMatch("/whatsapp"));

  return { sendLocation, pending };
}
