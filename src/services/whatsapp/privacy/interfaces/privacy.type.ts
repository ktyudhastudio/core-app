export type PrivacyField = "last-seen" | "online" | "profile-picture" | "status" | "read-receipts" | "groups-add" | "calls" | "messages" | "disappearing-mode";

/** Pengaturan privasi mentah dari Baileys (fetchPrivacySettings) */
export interface PrivacySettings {
  readreceipts?: string;
  profile?: string;
  status?: string;
  online?: string;
  last?: string;
  groupadd?: string;
  calladd?: string;
  messages?: string;
}

export interface RejectCallPayload {
  id: string;
  from: string;
}
