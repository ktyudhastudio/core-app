import useMutation from "@lib/swr/useMutation";
import { keyMatch } from "@lib/swr/useApi";
import { WA_ENDPOINTS } from "../../endpoints";
import type { PrivacyField } from "../interfaces/privacy.type";

export default function useUpdatePrivacy() {
  const { send, pending } = useMutation();
  const updatePrivacy = (field: PrivacyField, value: string) => send("patch", WA_ENDPOINTS.privacyField(field), { value }, keyMatch("/whatsapp"));

  return { updatePrivacy, pending };
}
