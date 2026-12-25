import useMutation from "@lib/swr/useMutation";
import { keyMatch } from "@lib/swr/useApi";
import { WA_ENDPOINTS } from "../../endpoints";
import type { GroupSetting } from "../interfaces/group.type";

export default function useUpdateGroupSetting() {
  const { send, pending } = useMutation();
  const updateGroupSetting = (jid: string, setting: GroupSetting) => send("patch", WA_ENDPOINTS.groupField(jid, "setting"), { setting }, keyMatch("/whatsapp"));

  return { updateGroupSetting, pending };
}
