import useMutation from "@lib/swr/useMutation";
import { keyMatch } from "@lib/swr/useApi";
import { WA_ENDPOINTS } from "../../endpoints";

export default function useBlockContact() {
  const { send, pending } = useMutation();
  const blockContact = (jid: string) => send("post", WA_ENDPOINTS.privacyBlock, { jid }, keyMatch("/whatsapp"));

  return { blockContact, pending };
}
