import useApi from "@lib/swr/useApi";
import { WA_ENDPOINTS } from "../../endpoints";
import type { Group } from "../interfaces/group.type";

export default function useGetInviteInfo(code: string | null) {
  return useApi<Group>(code ? WA_ENDPOINTS.groupInviteInfo(code) : null);
}
