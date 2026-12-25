export type MessageType = "text" | "image" | "video" | "audio" | "document" | "sticker" | "location" | "other";
export type MessageStatus = "pending" | "sent" | "delivered" | "read" | "failed";

export interface ChatMessage {
  id: string;
  jid: string;
  from_me: boolean;
  sender_jid: string | null;
  push_name: string | null;
  type: MessageType;
  text: string | null;
  caption: string | null;
  file_name: string | null;
  mimetype: string | null;
  status: MessageStatus | null;
  timestamp: string;
  quoted_id: string | null;
}

export interface Chat {
  jid: string;
  name: string | null;
  is_group: boolean;
  unread_count: number;
  last_message: (Pick<ChatMessage, "id" | "from_me" | "type" | "text" | "file_name" | "status" | "timestamp">) | null;
  updated_at: string;
}

/** Kunci pesan WhatsApp (bentuk Baileys) untuk aksi per pesan */
export interface MessageKey {
  remoteJid: string;
  id: string;
  fromMe: boolean;
  participant?: string;
}

/** Kunci pesan dari baris pesan chat */
export const keyOf = (message: Pick<ChatMessage, "id" | "jid" | "from_me" | "sender_jid">): MessageKey => ({
  remoteJid: message.jid,
  id: message.id,
  fromMe: message.from_me,
  ...(message.jid.endsWith("@g.us") && !message.from_me && message.sender_jid ? { participant: message.sender_jid } : {}),
});
