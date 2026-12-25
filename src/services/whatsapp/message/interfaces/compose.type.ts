export type { MessageKey } from "@services/whatsapp/chat/interfaces/chat.type";

export interface PollPayload {
  name: string;
  values: string[];
  selectableCount: number;
}

export interface StatusUpdatePayload {
  text: string;
  statusJidList: string[];
  backgroundColor?: string;
  font?: number;
}
