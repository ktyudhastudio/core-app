import useMutation from "@lib/swr/useMutation";
import { keyMatch } from "@lib/swr/useApi";
import { WA_ENDPOINTS } from "../../endpoints";
import type { MemberAddMode } from "../interfaces/group.type";

export default function useUpdateMemberAddMode() {
  const { send, pending } = useMutation();
  const updateMemberAddMode = (jid: string, mode: MemberAddMode) => send("patch", WA_ENDPOINTS.groupField(jid, "member-add-mode"), { mode }, keyMatch("/whatsapp"));

  return { updateMemberAddMode, pending };
}
