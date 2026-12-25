import useMutation from "@lib/swr/useMutation";
import { keyMatch } from "@lib/swr/useApi";
import { WA_ENDPOINTS } from "../../endpoints";

export default function useSendToBroadcastList() {
  const { send, pending } = useMutation();
  const sendToBroadcastList = (broadcastJid: string, text: string) => send("post", WA_ENDPOINTS.broadcastListSend, { broadcastJid, content: { text } }, keyMatch("/whatsapp"));

  return { sendToBroadcastList, pending };
}
