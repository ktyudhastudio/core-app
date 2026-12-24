import type { WhatsappLog } from "@services/whatsapp/log/interfaces/log.type";

export interface Dashboard {
  totals: { users: number; roles: number; permissions: number; api_keys_active: number };
  whatsapp: { connected: boolean | null; messages_total: number; messages_today: number; failed_total: number; success_rate: number };
  messages_per_day: { date: string; sent: number; failed: number }[];
  recent_messages: WhatsappLog[];
}
