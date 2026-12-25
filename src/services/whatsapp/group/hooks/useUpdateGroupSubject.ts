import useMutation from "@lib/swr/useMutation";
import { keyMatch } from "@lib/swr/useApi";
import { WA_ENDPOINTS } from "../../endpoints";

export default function useUpdateGroupSubject() {
  const { send, pending } = useMutation();
  const updateGroupSubject = (jid: string, subject: string) => send("patch", WA_ENDPOINTS.groupField(jid, "subject"), { subject }, keyMatch("/whatsapp"));

  return { updateGroupSubject, pending };
}
