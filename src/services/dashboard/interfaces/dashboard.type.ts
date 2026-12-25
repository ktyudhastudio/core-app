export interface DayStat {
  /** YYYY-MM-DD (UTC) */
  date: string;
  incoming: number;
  outgoing: number;
  failed: number;
}

export interface Dashboard {
  totals: { users: number; roles: number; permissions: number; api_keys_active: number };
  whatsapp: {
    /** connected null = penyedia WhatsApp tak terjangkau */
    connected: boolean | null;
    messages_today: number;
    messages_total: number;
    incoming_today: number;
    outgoing_today: number;
    failed_total: number;
    /** 14 hari terakhir, terlama dulu, hari kosong berisi nol */
    messages_per_day: DayStat[];
  };
}
