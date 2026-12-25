import useMutation from "@lib/swr/useMutation";
import { keyMatch } from "@lib/swr/useApi";
import { WA_ENDPOINTS } from "../../endpoints";

export default function useUnblockContact() {
  const { send, pending } = useMutation();
  const unblockContact = (jid: string) => send("post", WA_ENDPOINTS.privacyUnblock, { jid }, keyMatch("/whatsapp"));

  return { unblockContact, pending };
}
