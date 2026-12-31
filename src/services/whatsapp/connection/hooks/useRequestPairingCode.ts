import useMutation from "@lib/swr/useMutation";
import { keyMatch } from "@lib/swr/useApi";
import { WA_ENDPOINTS } from "../../endpoints";
import { devicePath } from "../../device/path";
import type { PairingCode } from "../interfaces/connection.type";

export default function useRequestPairingCode(deviceId: string) {
  const { send, pending } = useMutation();
  const requestPairingCode = (phone: string) => send<PairingCode>("post", devicePath(WA_ENDPOINTS.connectionPairingCode, deviceId), { phone }, keyMatch("/whatsapp"));

  return { requestPairingCode, pending };
}
