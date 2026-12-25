import useMutation from "@lib/swr/useMutation";
import { keyMatch } from "@lib/swr/useApi";
import { WA_ENDPOINTS } from "../../endpoints";

export default function useDeleteBroadcastList() {
  const { send, pending } = useMutation();
  const deleteBroadcastList = (jid: string) => send("delete", WA_ENDPOINTS.broadcastList(jid), keyMatch("/whatsapp"));

  return { deleteBroadcastList, pending };
}
