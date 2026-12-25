import useApi from "@lib/swr/useApi";
import { WA_ENDPOINTS } from "../../endpoints";
import type { JoinRequest } from "../interfaces/group.type";

export default function useGetJoinRequests(jid: string | null) {
  return useApi<JoinRequest[]>(jid ? WA_ENDPOINTS.groupJoinRequests(jid) : null);
}
