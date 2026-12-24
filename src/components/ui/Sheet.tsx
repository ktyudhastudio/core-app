import { useId, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Maximize2, Minimize2, X } from "lucide-react";
import * as dialog from "@zag-js/dialog";
import { normalizeProps, useMachine } from "@zag-js/react";
import { cn } from "@helpers/cn";
import { renderContent, type Content, type TriggerProps } from "./zag";

const SIDE = {
  right: { positioner: "justify-end", content: "h-full w-3/4 max-w-sm data-[state=open]:slide-in-from-right" },
  left: { positioner: "justify-start", content: "h-full w-3/4 max-w-sm data-[state=open]:slide-in-from-left" },
  top: { positioner: "flex-col justify-start", content: "w-full data-[state=open]:slide-in-from-top" },
  bottom: { positioner: "flex-col justify-end", content: "w-full data-[state=open]:slide-in-from-bottom" },
};

interface Props {
  title: ReactNode;
  description?: ReactNode;
  side?: keyof typeof SIDE;
  trigger?: (props: TriggerProps) => ReactNode;
  children?: Content;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  portal?: boolean;
  /** tampilkan tombol untuk memperlebar sheet ke seluruh layar */
  maximizable?: boolean;
  className?: string;
}

/** Panel geser dari tepi layar (juga dipakai sebagai modal samping) */
export default function Sheet({ title, description, side = "right", trigger, children, open, defaultOpen, onOpenChange, portal = true, maximizable, className }: Props) {
  const [maximized, setMaximized] = useState(false);
  const service = useMachine(dialog.machine, { id: useId(), open, defaultOpen, onOpenChange: (d) => onOpenChange?.(d.open) });
  const api = dialog.connect(service, normalizeProps);
  const layer = (
    <div className="contents">
      <div {...api.getBackdropProps()} className="fixed inset-0 z-70 bg-overlay backdrop-blur-xs data-[state=open]:animate-in data-[state=open]:fade-in-0" />
      <div {...api.getPositionerProps()} className={cn("fixed inset-0 z-70 flex p-3", SIDE[side].positioner)}>
        <div
          {...api.getContentProps()}
          data-midone="sheet"
          className={cn(
            "relative flex flex-col rounded-box border border-border bg-popover px-6 pt-6 pb-7 text-foreground shadow-popup outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:duration-300",
            SIDE[side].content,
            className,
            maximized && "h-full w-full max-w-none",
          )}
        >
          <h2 {...api.getTitleProps()} className="pe-6 text-lg font-medium">
            {title}
          </h2>
          {description && (
            <p {...api.getDescriptionProps()} className="mt-1.5 text-muted-foreground">
              {description}
            </p>
          )}
          {/* padding + margin negatif memberi ruang bagi cincin fokus agar tidak terpotong overflow */}
          {children && <div className="-mx-1.5 mt-3.5 flex-1 overflow-y-auto px-1.5 py-1.5">{renderContent(children, () => api.setOpen(false))}</div>}
          {maximizable && (
            <button
              type="button"
              aria-label={maximized ? "Restore" : "Maximize"}
              onClick={() => setMaximized(!maximized)}
              className="absolute end-9 top-6 flex size-6 cursor-pointer items-center justify-center rounded-item text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring [&>svg]:size-4"
            >
              {maximized ? <Minimize2 /> : <Maximize2 />}
            </button>
          )}
          <button
            {...api.getCloseTriggerProps()}
            className="absolute -end-2 -top-2 flex size-8 cursor-pointer items-center justify-center rounded-full border border-border bg-popover text-muted-foreground shadow-control outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring [&>svg]:size-4"
          >
            <X />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {trigger?.(api.getTriggerProps())}
      {portal ? createPortal(layer, document.body) : layer}
    </>
  );
}
