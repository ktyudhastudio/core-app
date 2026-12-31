import { ChartNoAxesColumn, ContactRound, MapPin, MessageSquareText, Paperclip, UserRoundPlus, type LucideIcon } from "lucide-react";
import { isValidWhatsapp, normalizeWhatsapp } from "@helpers/whatsapp";

export const TYPES = ["text", "media", "poll", "location", "contact", "invite"] as const;
export type MessageType = (typeof TYPES)[number];

export const TYPE_META: Record<MessageType, { label: string; icon: LucideIcon; permission?: string }> = {
  text: { label: "Text", icon: MessageSquareText },
  media: { label: "File", icon: Paperclip },
  poll: { label: "Poll", icon: ChartNoAxesColumn },
  location: { label: "Location", icon: MapPin },
  contact: { label: "Contact", icon: ContactRound },
  invite: { label: "Invite", icon: UserRoundPlus, permission: "whatsapp-groups read" },
};

/** Isian semua jenis pesan disimpan bersama, jadi berpindah jenis tidak menghapus ketikan */
export const EMPTY_DRAFT = {
  text: "",
  files: [] as File[],
  caption: "",
  question: "",
  options: ["", ""],
  multiple: false,
  latitude: "",
  longitude: "",
  contactName: "",
  contactPhone: "",
  group: "",
};
export type Draft = typeof EMPTY_DRAFT;

export const filledOptions = (draft: Draft) => draft.options.map((o) => o.trim()).filter(Boolean);

const inRange = (value: string, limit: number) => value.trim() !== "" && Math.abs(Number(value)) <= limit;

/** Apa yang masih kurang sebelum bisa dikirim; null = siap */
export function missing(type: MessageType, draft: Draft): string | null {
  switch (type) {
    case "text":
      return draft.text.trim() ? null : "Write a message.";
    case "media":
      return draft.files.length ? null : "Choose a file.";
    case "poll":
      if (!draft.question.trim()) return "Add a question.";
      return filledOptions(draft).length >= 2 ? null : "Add at least two options.";
    case "location":
      return inRange(draft.latitude, 90) && inRange(draft.longitude, 180) ? null : "Enter a valid latitude and longitude.";
    case "contact":
      if (!draft.contactName.trim()) return "Add the contact's name.";
      return isValidWhatsapp(normalizeWhatsapp(draft.contactPhone)) ? null : "Enter a valid contact number.";
    case "invite":
      return draft.group ? null : "Pick the group to invite to.";
  }
}
