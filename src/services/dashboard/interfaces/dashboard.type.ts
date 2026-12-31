export interface Dashboard {
  totals: { users: number; roles: number; permissions: number; api_keys_active: number };
  whatsapp: {
    /** connected null = penyedia WhatsApp tak terjangkau */
    connected: boolean | null;
  };
}
