import { useEffect, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import useSwipeDown from "@hooks/useSwipeDown";

interface Props {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}

/** Panel dari bawah layar untuk aksi di perangkat seluler */
export default function BottomSheet({ open, title, onClose, children }: Props) {
  const swipe = useSwipeDown(onClose);
  useEffect(() => {
    if (!open) return;

    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);

    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-80 flex items-end" style={{ pointerEvents: "auto" }}>
      <div className="absolute inset-0 bg-overlay animate-in fade-in-0" onClick={onClose} />
      <div role="dialog" aria-label={title} style={swipe.style} className="relative w-full rounded-t-box border border-b-0 border-border bg-popover px-4 pt-2 pb-6 text-foreground shadow-popup animate-in slide-in-from-bottom">
        <div {...swipe.handle} aria-hidden className="-mt-2 mb-1 flex h-7 cursor-grab touch-none items-center justify-center">
          <div className="h-1.5 w-11 rounded-full bg-border" />
        </div>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-base font-medium">{title}</h3>
          <button type="button" aria-label="Close" onClick={onClose} className="flex size-8 cursor-pointer items-center justify-center rounded-control text-muted-foreground hover:bg-accent [&>svg]:size-4">
            <X />
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  );
}
