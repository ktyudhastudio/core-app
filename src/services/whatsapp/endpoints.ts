/** Seluruh jalur gateway WhatsApp di core-hub; ubah di sini bila kontrak BE bergeser */
const WA = "/whatsapp";
const jid = (value: string) => encodeURIComponent(value);

export const WA_ENDPOINTS = {
  all: `${WA}/`,
  status: `${WA}/status`,
  connection: `${WA}/connection`,
  connectionLogout: `${WA}/connection/logout`,
  connectionReconnect: `${WA}/connection/reconnect`,
  connectionPairingCode: `${WA}/connection/pairing-code`,
  groups: `${WA}/groups`,
  group: (value: string) => `${WA}/groups/${jid(value)}`,
  groupParticipants: (value: string) => `${WA}/groups/${jid(value)}/participants`,
  groupField: (value: string, field: "subject" | "description" | "setting" | "member-add-mode" | "ephemeral") => `${WA}/groups/${jid(value)}/${field}`,
  groupLeave: (value: string) => `${WA}/groups/${jid(value)}/leave`,
  groupInviteLink: (value: string) => `${WA}/groups/${jid(value)}/invite-link`,
  groupInviteRevoke: (value: string) => `${WA}/groups/${jid(value)}/invite-link/revoke`,
  groupJoinRequests: (value: string) => `${WA}/groups/${jid(value)}/join-requests`,
  groupJoin: `${WA}/groups/join`,
  groupInviteInfo: (code: string) => `${WA}/group-invites/${encodeURIComponent(code)}`,
  privacySettings: `${WA}/privacy/settings`,
  privacyBlocklist: `${WA}/privacy/blocklist`,
  privacyBlock: `${WA}/privacy/block`,
  privacyUnblock: `${WA}/privacy/unblock`,
  privacyField: (field: string) => `${WA}/privacy/${field}`,
  messageText: `${WA}/messages`,
  messagePoll: `${WA}/messages/poll`,
  social: (action: "location" | "contact" | "group-invite") => `${WA}/social/${action}`,
  callReject: `${WA}/calls/reject`,
  statusUpdate: `${WA}/status-updates`,
  broadcastListSend: `${WA}/broadcast-lists/send`,
  broadcastList: (value: string) => `${WA}/broadcast-lists/${jid(value)}`,
} as const;
