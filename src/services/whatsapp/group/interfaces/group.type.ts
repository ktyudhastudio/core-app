export interface GroupParticipant {
  id: string;
  admin?: "admin" | "superadmin" | null;
}

export interface Group {
  id: string;
  subject: string;
  desc?: string | null;
  owner?: string | null;
  creation?: number | null;
  size?: number;
  participants?: GroupParticipant[];
  /** true = hanya admin yang boleh mengirim */
  announce?: boolean;
  /** true = hanya admin yang boleh mengubah info grup */
  restrict?: boolean;
  memberAddMode?: boolean | "admin_add" | "all_member_add";
  joinApprovalMode?: boolean;
  ephemeralDuration?: number;
}

export interface CreateGroupPayload {
  subject: string;
  participants: string[];
}

export type ParticipantAction = "add" | "remove" | "promote" | "demote";
export type JoinRequestAction = "approve" | "reject";

export interface ParticipantsPayload<A extends string = ParticipantAction> {
  participants: string[];
  action: A;
}

export type GroupSetting = "announcement" | "not_announcement" | "locked" | "unlocked";
export type MemberAddMode = "admin_add" | "all_member_add";

export interface InviteLink {
  link: string;
}

export interface JoinRequest {
  jid: string;
  request_method?: string;
  request_time?: string | number;
}
