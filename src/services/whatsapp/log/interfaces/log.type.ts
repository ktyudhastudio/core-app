export interface WhatsappLog {
  id: number;
  to: string;
  kind: "text" | "media";
  body: string | null;
  file_name: string | null;
  status: "sent" | "failed" | "pending";
  error: string | null;
  batch_id: string | null;
  created_at: string;
}

/** Satu percakapan = satu tujuan dengan pesan terakhirnya */
export interface WhatsappChat {
  to: string;
  messages_count: number;
  last_message: { body: string | null; kind: "text" | "media"; status: "sent" | "failed" | "pending"; created_at: string };
}
