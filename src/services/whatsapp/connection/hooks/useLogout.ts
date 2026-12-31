import useMutation from "@lib/swr/useMutation";
import { keyMatch } from "@lib/swr/useApi";
import { WA_ENDPOINTS } from "../../endpoints";
import { devicePath } from "../../device/path";

export default function useLogout(deviceId: string) {
  const { send, pending } = useMutation();
  const logout = () => send("post", devicePath(WA_ENDPOINTS.connectionLogout, deviceId), keyMatch("/whatsapp"));

  return { logout, pending };
}
