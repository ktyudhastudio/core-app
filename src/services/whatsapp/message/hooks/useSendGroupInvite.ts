import useMutation from "@lib/swr/useMutation";
import { keyMatch } from "@lib/swr/useApi";
import { WA_ENDPOINTS } from "../../endpoints";

export default function useSendGroupInvite() {
  const { send, pending } = useMutation();
  const sendGroupInvite = (jid: string, groupInvite: unknown) => send("post", WA_ENDPOINTS.social("group-invite"), { jid, groupInvite }, keyMatch("/whatsapp"));

  return { sendGroupInvite, pending };
}
