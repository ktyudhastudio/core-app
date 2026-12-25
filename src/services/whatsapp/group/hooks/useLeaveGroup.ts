import useMutation from "@lib/swr/useMutation";
import { keyMatch } from "@lib/swr/useApi";
import { WA_ENDPOINTS } from "../../endpoints";

export default function useLeaveGroup() {
  const { send, pending } = useMutation();
  const leaveGroup = (jid: string) => send("post", WA_ENDPOINTS.groupLeave(jid), keyMatch("/whatsapp"));

  return { leaveGroup, pending };
}
