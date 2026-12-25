import useMutation from "@lib/swr/useMutation";
import { keyMatch } from "@lib/swr/useApi";
import { WA_ENDPOINTS } from "../../endpoints";
import type { RejectCallPayload } from "../interfaces/privacy.type";

export default function useRejectCall() {
  const { send, pending } = useMutation();
  const rejectCall = (payload: RejectCallPayload) => send("post", WA_ENDPOINTS.callReject, payload, keyMatch("/whatsapp"));

  return { rejectCall, pending };
}
