import useMutation from "@lib/swr/useMutation";
import { keyMatch } from "@lib/swr/useApi";
import { WA_ENDPOINTS } from "../../endpoints";

export default function useUpdateDisappearingMode() {
  const { send, pending } = useMutation();
  const updateDisappearingMode = (durationSeconds: number) => send("patch", WA_ENDPOINTS.privacyField("disappearing-mode"), { durationSeconds }, keyMatch("/whatsapp"));

  return { updateDisappearingMode, pending };
}
