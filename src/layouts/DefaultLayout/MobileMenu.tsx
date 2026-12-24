import { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, Settings } from "lucide-react";
import Avatar from "@components/ui/Avatar";
import ScrollArea from "@components/ui/ScrollArea";
import Sheet from "@components/ui/Sheet";
import { useScrollMask } from "@hooks/useScrollEdges";
import { useCurrentUser } from "./Actions";
import { BrandLabel, LogoMark } from "./Logo";
import MenuTree from "./MenuTree";

/** Tombol hamburger + sheet menu untuk layar kecil */
export default function MobileMenu({ triggerClass }: { triggerClass: string }) {
  const [open, setOpen] = useState(false);
  const { name, email } = useCurrentUser();
  const scroll = useScrollMask();

  return (
    <Sheet
      open={open}
      onOpenChange={setOpen}
      title="Menu"
      side="left"
      className="w-[85%] max-w-80 border-frame-foreground/15 bg-frame p-0 text-frame-foreground [&_[data-part=title]]:sr-only [&>div:not([data-part])]:mt-0 [&>div:not([data-part])]:flex [&>div:not([data-part])]:min-h-0 [&>div:not([data-part])]:flex-col [&>div:not([data-part])]:overflow-hidden [&_[data-part=close-trigger]]:top-4 [&_[data-part=close-trigger]]:end-4 [&_[data-part=close-trigger]]:border-frame-foreground/20 [&_[data-part=close-trigger]]:bg-frame-foreground/10 [&_[data-part=close-trigger]]:text-frame-foreground [&_[data-part=close-trigger]]:shadow-none"
      trigger={(props) => (
        <button {...props} className={triggerClass} aria-label="Menu">
          <Menu />
        </button>
      )}
    >
      <div className="flex h-16 shrink-0 items-center gap-3 ps-5 pe-14">
        <LogoMark className="h-5 w-auto shrink-0" />
        <BrandLabel className="text-base whitespace-nowrap" />
      </div>
      <ScrollArea viewportRef={scroll.ref} className="scroll-fill scroll-on-frame min-h-0 flex-1" style={scroll.style} onScroll={scroll.measure}>
        <div className="px-3">
          <MenuTree sheet onNavigate={() => setOpen(false)} />
        </div>
      </ScrollArea>
      <div className="shrink-0 p-3">
        <div className="flex items-center gap-3 rounded-full border border-frame-foreground/20 bg-frame-foreground/10 p-1.5 dark:border-border dark:bg-background">
          <Avatar name={name} bordered={false} className="size-8 rounded-full text-xs" />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[0.8125rem] leading-tight font-medium">{name}</span>
            <span className="block truncate text-xs leading-tight text-frame-foreground/60">{email}</span>
          </span>
          <Link
            to="/account/settings"
            className="me-1 flex size-8 items-center justify-center rounded-full text-frame-foreground/70 hover:bg-frame-foreground/10 hover:text-frame-foreground"
            aria-label="Settings"
            onClick={() => setOpen(false)}
          >
            <Settings className="size-4" />
          </Link>
        </div>
      </div>
    </Sheet>
  );
}
