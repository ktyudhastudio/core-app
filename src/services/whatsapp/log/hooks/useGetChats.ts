import useApi, { type Params } from "@lib/swr/useApi";
import type { WhatsappChat } from "../interfaces/log.type";

export default function useGetChats(params?: Params) {
  return useApi<WhatsappChat[]>("/whatsapp/chats", params);
}
