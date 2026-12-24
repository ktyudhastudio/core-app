import { useState, type ReactNode } from "react";
import { Link, Mail, Send, Share2 } from "lucide-react";
import BottomSheet from "@components/ui/BottomSheet";
import useIsMobile from "@hooks/useIsMobile";
import Menu, { type MenuEntry } from "@components/ui/Menu";
import { toaster } from "@components/ui/Toaster";
import type { TriggerProps } from "@components/ui/zag";
import { copyText } from "@helpers/clipboard";
import type { StoredFile } from "@services/storage/file/interfaces/file.type";

import { siFacebook, siInstagram, siTelegram, siWhatsapp, siX } from "simple-icons";

const LINKEDIN =
  "M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45z";

/** Ikon merek berwarna asli (lucide tidak menyediakan ikon merek) */
const Brand = ({ path, color }: { path: string; color: string }) => (
  <svg viewBox="0 0 24 24" fill={color} aria-hidden className="size-full">
    <path d={path} />
  </svg>
);

const TARGETS: Record<string, (url: string, text: string) => string> = {
  whatsapp: (url, text) => `https://wa.me/?text=${encodeURIComponent(`${text}\n${url}`)}`,
  telegram: (url, text) => `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`,
  facebook: (url) => `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
  x: (url, text) => `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`,
  linkedin: (url) => `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
  email: (url, text) => `mailto:?subject=${encodeURIComponent(text)}&body=${encodeURIComponent(url)}`,
};

const canShareNatively = typeof navigator !== "undefined" && "share" in navigator;

const ITEMS: MenuEntry[] = [
  { value: "core", label: "Send with CORE WhatsApp", icon: <Send /> },
  { type: "separator" },
  { value: "whatsapp", label: "WhatsApp", icon: <Brand path={siWhatsapp.path} color="#25D366" /> },
  { value: "telegram", label: "Telegram", icon: <Brand path={siTelegram.path} color="#26A5E4" /> },
  { value: "instagram", label: "Instagram", icon: <Brand path={siInstagram.path} color="#E1306C" /> },
  { value: "facebook", label: "Facebook", icon: <Brand path={siFacebook.path} color="#0866FF" /> },
  { value: "x", label: "X", icon: <Brand path={siX.path} color="currentColor" /> },
  { value: "linkedin", label: "LinkedIn", icon: <Brand path={LINKEDIN} color="#0A66C2" /> },
  { value: "email", label: "Email", icon: <Mail /> },
  { type: "separator" },
  ...(canShareNatively ? [{ value: "native", label: "More apps...", icon: <Share2 /> }] : []),
  { value: "copy", label: "Copy link", icon: <Link /> },
];

interface Props {
  file: StoredFile;
  trigger: (props: TriggerProps) => ReactNode;
  /** dipilihnya "Send with CORE WhatsApp" */
  onSendWithCore: (file: StoredFile) => void;
}

/** Menu bagikan: membuka aplikasi/situs tujuan dengan tautan file terisi */
export default function ShareMenu({ file, trigger, onSendWithCore }: Props) {
  const select = async (value: string) => {
    if (value === "core") return onSendWithCore(file);
    if (value === "copy") return copyText(file.url);

    if (value === "instagram") {
      /** Instagram tidak punya tautan bagikan web: salin lalu buka DM-nya */
      await copyText(file.url);
      toaster.info({ title: "Link copied", description: "Paste it in your Instagram message." });
      window.open("https://www.instagram.com/direct/inbox/", "_blank", "noopener");

      return;
    }

    if (value === "native") {
      try {
        await navigator.share({ title: file.name, url: file.url });
      } catch {
        /* dibatalkan pengguna */
      }

      return;
    }

    window.open(TARGETS[value](file.url, file.name), value === "email" ? "_self" : "_blank", "noopener");
  };

  const mobile = useIsMobile();
  const [open, setOpen] = useState(false);

  if (!mobile) return <Menu items={ITEMS} placement="bottom-end" onSelect={select} trigger={trigger} />;

  const choose = (value: string) => {
    setOpen(false);
    void select(value);
  };

  return (
    <>
      {trigger({ type: "button", onClick: () => setOpen(true) })}
      <BottomSheet open={open} title="Share" onClose={() => setOpen(false)}>
        <div className="grid grid-cols-4 gap-x-2 gap-y-4">
          {ITEMS.map((item) =>
            "value" in item && item.type !== "checkbox" ? (
              <button key={item.value} type="button" onClick={() => choose(item.value)} className="flex cursor-pointer flex-col items-center gap-1.5 rounded-item p-1 text-center text-xs outline-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring [&>span>svg]:size-6">
                <span className="flex size-12 items-center justify-center rounded-full bg-muted">{item.icon}</span>
                <span className="leading-tight">{item.value === "core" ? "CORE" : item.label}</span>
              </button>
            ) : null,
          )}
        </div>
      </BottomSheet>
    </>
  );
}
