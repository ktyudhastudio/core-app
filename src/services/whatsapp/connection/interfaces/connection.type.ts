export type ConnectionState = "open" | "connecting" | "close";

export interface Connection {
  state: ConnectionState;
  connected: boolean;
  qr: string | null;
  /** PNG data URL */
  qrImage: string | null;
  qrExpiresAt: string | number | null;
  pairingCode: string | null;
  pairingCodeExpiresAt?: string | null;
  me: { jid: string; name?: string | null } | null;
  lastDisconnect: { reason: string | number | null; at: string | null } | null;
}

export interface PairingCode {
  pairingCode?: string;
  code?: string;
}
