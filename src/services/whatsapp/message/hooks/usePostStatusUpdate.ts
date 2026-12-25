import useMutation from "@lib/swr/useMutation";
import { keyMatch } from "@lib/swr/useApi";
import { WA_ENDPOINTS } from "../../endpoints";
import type { StatusUpdatePayload } from "../interfaces/compose.type";

export default function usePostStatusUpdate() {
  const { send, pending } = useMutation();
  const postStatusUpdate = (payload: StatusUpdatePayload) => send("post", WA_ENDPOINTS.statusUpdate, payload, keyMatch("/whatsapp"));

  return { postStatusUpdate, pending };
}
