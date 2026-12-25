import useMutation from "@lib/swr/useMutation";
import { keyMatch } from "@lib/swr/useApi";
import { WA_ENDPOINTS } from "../../endpoints";
import { toVcard } from "../../vcard";

export default function useSendContact() {
  const { send, pending } = useMutation();
  const sendContact = (jid: string, displayName: string, phone: string) => send("post", WA_ENDPOINTS.social("contact"), { jid, displayName, contacts: [{ displayName, vcard: toVcard(displayName, phone) }] }, keyMatch("/whatsapp"));

  return { sendContact, pending };
}
