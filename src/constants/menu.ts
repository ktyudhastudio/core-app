import {
  CloudUpload, Folder, FolderOpen, Image, KeyRound, LayoutDashboard, LockKeyhole, MessageCircle, MessageSquareShare,
  ShieldCheck, UsersRound, Wifi, type LucideIcon,
  MessagesSquare,
  Megaphone,
} from "lucide-react";

export interface MenuItem {
  title: string;
  icon: LucideIcon;
  to?: string;
  badge?: number;
  children?: MenuItem[];
}

/** string = judul bagian (Overview, Commerce, …) */
export type MenuEntry = string | MenuItem;

export const MENU: MenuEntry[] = [
  "Overview",
  { title: "Dashboard", icon: LayoutDashboard, to: "/" },
  "Users",
  { title: "Users", icon: UsersRound, to: "/users" },
  { title: "Roles", icon: ShieldCheck, to: "/roles" },
  { title: "Permissions", icon: LockKeyhole, to: "/permissions" },
  "WhatsApp",
  { title: "Chats", icon: MessagesSquare, to: "/whatsapp/chats" },
  { title: "Broadcast", icon: Megaphone, to: "/whatsapp/broadcast" },
  { title: "Send message", icon: MessageSquareShare, to: "/whatsapp/messages" },
  { title: "Media", icon: Image, to: "/whatsapp/media" },
  { title: "Connection", icon: Wifi, to: "/whatsapp/status" },
  "Storage",
  { title: "Files", icon: FolderOpen, to: "/storage/files" },
  { title: "Folders", icon: Folder, to: "/storage/folders" },
  "API keys",
  { title: "API keys", icon: KeyRound, to: "/api-keys" },
];

/** Ikon tiap bagian pada top menu */
export const SECTION_ICONS: Record<string, LucideIcon> = {
  Overview: LayoutDashboard,
  Users: UsersRound,
  WhatsApp: MessageCircle,
  Storage: CloudUpload,
  "API keys": KeyRound,
};

export const isSection = (entry: MenuEntry): entry is string => typeof entry === "string";

const flatten = (items: MenuItem[]): { to: string; title: string }[] =>
  items.flatMap((item) => [...(item.to ? [{ to: item.to, title: item.title }] : []), ...flatten(item.children ?? [])]);

export const firstTo = (item: MenuItem): string | undefined => item.to ?? item.children?.map(firstTo).find(Boolean);

export const hasActive = (item: MenuItem, pathname: string): boolean =>
  item.to === pathname || (item.children ?? []).some((child) => hasActive(child, pathname));

/** Jalur breadcrumb: bagian › grup › halaman (tanpa "Midone" di depan) */
export function breadcrumbFor(pathname: string): { label: string; href?: string }[] {
  const find = (items: MenuItem[]): { label: string; href?: string }[] | undefined => {
    for (const item of items) {
      if (item.to === pathname) return [{ label: item.title }];
      const rest = item.children && find(item.children);
      if (rest) return [{ label: item.title, href: firstTo(item) }, ...rest];
    }
  };

  let section: { label: string; href?: string } | undefined;
  for (let i = 0; i < MENU.length; i++) {
    const entry = MENU[i];
    if (isSection(entry)) {
      const next = MENU.slice(i + 1).find((e): e is MenuItem => !isSection(e));
      section = { label: entry, href: next && firstTo(next) };
      continue;
    }
    const found = find([entry]);
    if (found) return [...(section ? [section] : []), ...found];
  }

  return [];
}

export const ALL_LINKS = flatten(MENU.filter((e): e is MenuItem => !isSection(e)));

