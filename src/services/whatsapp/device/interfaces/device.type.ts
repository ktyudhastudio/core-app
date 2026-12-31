/** Satu device = satu nomor WhatsApp */
export interface Device {
  id: string;
  name: string;
  jid: string | null;
  status: string;
  enabled: boolean;
  is_default: boolean;
  created_at: string;
  updated_at: string;
}

export interface DevicePayload {
  name: string;
  enabled?: boolean;
  is_default?: boolean;
}
