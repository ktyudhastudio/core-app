export interface Dashboard {
  totals: { users: number; roles: number; permissions: number; api_keys_active: number };
  /** connected null = penyedia WhatsApp tak terjangkau */
  whatsapp: { connected: boolean | null };
}
