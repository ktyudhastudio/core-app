export interface BroadcastPayload {
  recipients: string[];
  message: string;
}

export interface BroadcastResult {
  to: string;
  status: "sent" | "failed" | "pending";
  error?: string | null;
}

/** Ringkasan satu siaran; `pending` > 0 berarti masih dikirim di latar */
export interface Broadcast {
  batch_id: string;
  total: number;
  sent?: number;
  failed?: number;
  pending?: number;
  results?: BroadcastResult[];
}
