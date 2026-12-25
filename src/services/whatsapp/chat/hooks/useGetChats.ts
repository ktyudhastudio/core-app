import useApi, { type Params } from "@lib/swr/useApi";
import type { Chat } from "../interfaces/chat.type";

export default function useGetChats(params?: Params) {
  return useApi<Chat[]>("/whatsapp/chats", params);
}
