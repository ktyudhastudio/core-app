import {
  CloudUpload, Folder, FolderOpen, KeyRound, LayoutDashboard, LockKeyhole, MessageCircle, MessageSquareShare,
  ShieldCheck, Smartphone, UsersRound, Wifi, type LucideIcon,
  Megaphone,
} from "lucide-react";

export interface MenuItem {
  title: string;
  icon: LucideIcon;
  to?: string;
  badge?: number;
  /** izin yang dibutuhkan agar menu tampil */
  permission?: string;
  children?: MenuItem[];
}

/** string = judul bagian (Overview, Commerce, …) */
export type MenuEntry = string | MenuItem;

export const MENU: MenuEntry[] = [
  "Overview",
  { title: "Dashboard", icon: LayoutDashboard, to: "/", permission: "dashboard read" },
  "Users",
  { title: "Users", icon: UsersRound, to: "/users", permission: "users read" },
  { title: "Roles", icon: ShieldCheck, to: "/roles", permission: "roles read" },
  { title: "Permissions", icon: LockKeyhole, to: "/permissions", permission: "permissions read" },
  "WhatsApp",
  { title: "Groups", icon: UsersRound, to: "/whatsapp/groups", permission: "whatsapp-groups read" },
  { title: "Send message", icon: MessageSquareShare, to: "/whatsapp/compose", permission: "whatsapp send" },
  { title: "Broadcast", icon: Megaphone, to: "/whatsapp/broadcast", permission: "whatsapp broadcast" },
  { title: "Privacy", icon: LockKeyhole, to: "/whatsapp/privacy", permission: "whatsapp-privacy read" },
  { title: "Numbers", icon: Smartphone, to: "/whatsapp/devices", permission: "whatsapp-devices read" },
  { title: "Connection", icon: Wifi, to: "/whatsapp/status", permission: "whatsapp status" },
  "Storage",
  { title: "Files", icon: FolderOpen, to: "/storage/files", permission: "storage-files read" },
  { title: "Folders", icon: Folder, to: "/storage/folders", permission: "storage-folders read" },
  "API keys",
  { title: "API keys", icon: KeyRound, to: "/api-keys", permission: "api-keys read" },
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


/** Buang menu yang tak diizinkan, lalu bagian yang tak punya menu lagi */
export function filterMenu(menu: MenuEntry[], can: (permission?: string) => boolean): MenuEntry[] {
  const keep = (item: MenuItem): MenuItem | undefined => {
    if (!can(item.permission)) return undefined;
    if (!item.children) return item;
    const children = item.children.map(keep).filter((c): c is MenuItem => !!c);

    return children.length ? { ...item, children } : undefined;
  };
  const out: MenuEntry[] = [];
  for (const entry of menu) {
    if (isSection(entry)) out.push(entry);
    else {
      const item = keep(entry);
      if (item) out.push(item);
    }
  }

  return out.filter((entry, i) => !isSection(entry) || (out[i + 1] !== undefined && !isSection(out[i + 1])));
}
