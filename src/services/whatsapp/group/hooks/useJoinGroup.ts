import useMutation from "@lib/swr/useMutation";
import { keyMatch } from "@lib/swr/useApi";
import { WA_ENDPOINTS } from "../../endpoints";

export default function useJoinGroup() {
  const { send, pending } = useMutation();
  const joinGroup = (code: string) => send("post", WA_ENDPOINTS.groupJoin, { code }, keyMatch("/whatsapp"));

  return { joinGroup, pending };
}
