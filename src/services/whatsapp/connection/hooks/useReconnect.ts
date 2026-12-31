import useMutation from "@lib/swr/useMutation";
import { keyMatch } from "@lib/swr/useApi";
import { WA_ENDPOINTS } from "../../endpoints";
import { devicePath } from "../../device/path";

export default function useReconnect(deviceId: string) {
  const { send, pending } = useMutation();
  const reconnect = () => send("post", devicePath(WA_ENDPOINTS.connectionReconnect, deviceId), keyMatch("/whatsapp"));

  return { reconnect, pending };
}
