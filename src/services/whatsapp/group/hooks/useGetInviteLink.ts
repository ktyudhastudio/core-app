import useApi from "@lib/swr/useApi";
import { WA_ENDPOINTS } from "../../endpoints";
import type { InviteLink } from "../interfaces/group.type";

export default function useGetInviteLink(jid: string | null) {
  return useApi<InviteLink>(jid ? WA_ENDPOINTS.groupInviteLink(jid) : null);
}
