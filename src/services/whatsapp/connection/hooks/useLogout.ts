import useMutation from "@lib/swr/useMutation";
import { keyMatch } from "@lib/swr/useApi";
import { WA_ENDPOINTS } from "../../endpoints";

export default function useLogout() {
  const { send, pending } = useMutation();
  const logout = () => send("post", WA_ENDPOINTS.connectionLogout, keyMatch("/whatsapp"));

  return { logout, pending };
}
