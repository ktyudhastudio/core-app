import useMutation from "@lib/swr/useMutation";
import { keyMatch } from "@lib/swr/useApi";
import { WA_ENDPOINTS } from "../../endpoints";
import type { InviteLink } from "../interfaces/group.type";

export default function useRevokeInviteLink() {
  const { send, pending } = useMutation();
  const revokeInviteLink = (jid: string) => send<InviteLink>("post", WA_ENDPOINTS.groupInviteRevoke(jid), keyMatch("/whatsapp"));

  return { revokeInviteLink, pending };
}
