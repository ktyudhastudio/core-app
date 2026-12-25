import useMutation from "@lib/swr/useMutation";
import { keyMatch } from "@lib/swr/useApi";
import { WA_ENDPOINTS } from "../../endpoints";

export default function useUpdateGroupDescription() {
  const { send, pending } = useMutation();
  const updateGroupDescription = (jid: string, description: string) => send("patch", WA_ENDPOINTS.groupField(jid, "description"), { description }, keyMatch("/whatsapp"));

  return { updateGroupDescription, pending };
}
