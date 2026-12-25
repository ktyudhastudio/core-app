import useMutation from "@lib/swr/useMutation";
import { keyMatch } from "@lib/swr/useApi";
import { WA_ENDPOINTS } from "../../endpoints";

export default function useUpdateGroupEphemeral() {
  const { send, pending } = useMutation();
  const updateGroupEphemeral = (jid: string, expirationSeconds: number) => send("patch", WA_ENDPOINTS.groupField(jid, "ephemeral"), { expirationSeconds }, keyMatch("/whatsapp"));

  return { updateGroupEphemeral, pending };
}
