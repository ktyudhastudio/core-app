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
