import useMutation from "@lib/swr/useMutation";
import { keyMatch } from "@lib/swr/useApi";
import { WA_ENDPOINTS } from "../../endpoints";
import type { PairingCode } from "../interfaces/connection.type";

export default function useRequestPairingCode() {
  const { send, pending } = useMutation();
  const requestPairingCode = (phone: string) => send<PairingCode>("post", WA_ENDPOINTS.connectionPairingCode, { phone }, keyMatch("/whatsapp"));

  return { requestPairingCode, pending };
}
