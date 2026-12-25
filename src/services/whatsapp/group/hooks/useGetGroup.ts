import useApi from "@lib/swr/useApi";
import { WA_ENDPOINTS } from "../../endpoints";
import type { Group } from "../interfaces/group.type";

export default function useGetGroup(jid: string | null) {
  return useApi<Group>(jid ? WA_ENDPOINTS.group(jid) : null);
}
