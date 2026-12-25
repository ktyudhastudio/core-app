import useApi from "@lib/swr/useApi";
import { WA_ENDPOINTS } from "../../endpoints";
import type { Group } from "../interfaces/group.type";

/** Baileys mengembalikan peta jid → grup; BE boleh juga mengirim larik */
export default function useGetGroups(enabled = true) {
  const result = useApi<Group[] | Record<string, Group>>(enabled ? WA_ENDPOINTS.groups : null);
  const raw = result.data;
  const data = raw ? (Array.isArray(raw) ? raw : Object.values(raw)) : undefined;

  return { ...result, data: data?.sort((a, b) => a.subject.localeCompare(b.subject)) };
}
