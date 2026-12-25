import useApi, { type Params } from "@lib/swr/useApi";
import type { ChatMessage } from "../interfaces/chat.type";

/** Halaman terbaru pesan satu chat; yang lebih lama dimuat lewat `before` */
export default function useGetChatMessages(jid: string | null, params?: Params) {
  return useApi<ChatMessage[]>(jid ? `/whatsapp/chats/${encodeURIComponent(jid)}/messages` : null, params);
}
