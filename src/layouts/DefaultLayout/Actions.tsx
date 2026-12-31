import useMenu from "@hooks/useMenu";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, KeyRound, LayoutGrid, LogOut, Moon, Sun, UserRound } from "lucide-react";
import Avatar from "@components/ui/Avatar";
import Badge from "@components/ui/Badge";
import Command, { type CommandItem } from "@components/ui/Command";
import ConfirmDialog from "@components/ui/ConfirmDialog";
import Menu, { type MenuEntry } from "@components/ui/Menu";
import Popover from "@components/ui/Popover";
import type { TriggerProps } from "@components/ui/zag";
import { type MenuItem } from "@constants/menu";
import { useTheme } from "@context/ThemeContext";
import useLogout from "@services/auth/hooks/useLogout";
import useGlobalStore from "@store/useStore";

const ICON = "flex size-9 cursor-pointer items-center justify-center rounded-item outline-none focus-visible:ring-3 [&>svg]:size-4";
/** Tombol ikon di atas permukaan halaman */
export const iconOnPage = `${ICON} text-foreground/80 hover:bg-accent hover:text-foreground focus-visible:ring-ring`;
/** Tombol ikon di atas warna frame */
export const iconOnFrame = `${ICON} text-frame-foreground/80 hover:bg-frame-foreground/10 hover:text-frame-foreground focus-visible:ring-frame-foreground/30`;

const pages = (items: Array<MenuItem | string>, parent?: string): CommandItem[] =>
  items.flatMap((item) =>
    typeof item === "string"
      ? []
      : [
          ...(item.to ? [{ value: item.to, label: item.title, group: "Pages", description: parent, icon: <item.icon /> }] : []),
          ...pages(item.children ?? [], item.title),
        ],
  );


const GROUP_ICONS = { Pages: <LayoutGrid /> };

const LOGOUT = "/login";
const ACCOUNT: MenuEntry[] = [
  { value: "/account/settings", label: "My account", icon: <UserRound /> },
  { value: "/api-keys", label: "API keys", icon: <KeyRound /> },
  { type: "separator" },
  { value: LOGOUT, label: "Log out", icon: <LogOut /> },
];

export function useCurrentUser() {
  const me = useGlobalStore((state) => state.me);

  return { name: me?.name || "Account", email: me?.email || "" };
}

function AccountHeader() {
  const { name, email } = useCurrentUser();
  const me = useGlobalStore((state) => state.me);

  return (
    <div className="max-w-72">
      <div className="flex items-center gap-3">
        <Avatar name={name} className="size-9 rounded-full text-xs" />
        <div className="min-w-0 leading-tight">
          <p className="truncate text-sm font-medium text-foreground">{name}</p>
          <p className="mt-0.5 truncate text-xs text-muted-foreground">{email}</p>
          {me?.whatsapp && <p className="mt-0.5 truncate text-xs text-muted-foreground">+{me.whatsapp}</p>}
        </div>
      </div>
      {!!me?.roles?.length && (
        <div className="mt-2 flex flex-wrap gap-1">
          {me.roles.map((role) => (
            <Badge key={role} variant="primary" look="outline">
              {role}
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}

/** Menu akun; Log out minta konfirmasi, memanggil API, lalu kembali ke /login */
export function AccountMenu({ trigger }: { trigger: (props: TriggerProps) => React.ReactNode }) {
  const navigate = useNavigate();
  const logout = useLogout();
  const setMe = useGlobalStore((state) => state.setMe);
  const [confirming, setConfirming] = useState(false);
  const [pending, setPending] = useState(false);

  const select = (value: string) => (value === LOGOUT ? setConfirming(true) : navigate(value));

  const confirm = async () => {
    setPending(true);
    try {
      await logout();
    } finally {
      // token sudah dihapus walau API gagal, jadi tetap keluar
      setMe(undefined);
      navigate(LOGOUT, { replace: true });
    }
  };

  return (
    <>
      <Menu items={ACCOUNT} className="min-w-60" onSelect={select} header={<AccountHeader />} trigger={trigger} />
      <ConfirmDialog
        open={confirming}
        onClose={() => setConfirming(false)}
        title="Log out?"
        description="You'll need a new WhatsApp code to sign in again."
        confirmLabel="Log out"
        danger
        pending={pending}
        onConfirm={confirm}
      />
    </>
  );
}

/** Pencarian, mode gelap, notifikasi, akun. `frame`: di atas warna frame */
export default function Actions({ frame }: { frame?: boolean }) {
  const navigate = useNavigate();
  const { dark, set } = useTheme();
  const { name } = useCurrentUser();
  const menu = useMenu();
  const search = useMemo(() => pages(menu), [menu]);
  const icon = frame ? iconOnFrame : iconOnPage;

  return (
    <div className="ms-auto flex items-center gap-1">
      <Command
        items={search}
        placeholder="Quick search..."
        groupIcons={GROUP_ICONS}
        className={
          frame
            ? "me-2 border-frame-foreground/20 bg-frame-foreground/10 text-frame-foreground/80 shadow-none hover:text-frame-foreground focus-visible:ring-frame-foreground/30"
            : "me-2"
        }
        onSelect={(to) => navigate(to)}
      />
      <button className={icon} aria-label={dark ? "Light mode" : "Dark mode"} onClick={() => set({ dark: !dark })}>
        {dark ? <Sun /> : <Moon />}
      </button>
      <Popover
        title="Notifications"
        trigger={(props) => (
          <button {...props} className={icon} aria-label="Notifications">
            <Bell />
          </button>
        )}
      >
        <p className="py-6 text-center text-muted-foreground">No new notifications.</p>
      </Popover>
      <AccountMenu
        trigger={(props) => (
          <button {...props} className="ms-2 cursor-pointer rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring" aria-label="Account">
            <Avatar name={name} className="size-8 rounded-full text-xs ring-offset-background" />
          </button>
        )}
      />
    </div>
  );
}
