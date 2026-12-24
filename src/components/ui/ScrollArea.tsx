import { useId, type CSSProperties, type ReactNode, type Ref, type UIEvent } from "react";
import { normalizeProps, useMachine } from "@zag-js/react";
import * as scrollArea from "@zag-js/scroll-area";
import { cn } from "@helpers/cn";

interface Props {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  onScroll?: (event: UIEvent<HTMLDivElement>) => void;
  viewportRef?: Ref<HTMLDivElement>;
}

const SCROLLBAR =
  "pointer-events-none relative m-1 flex rounded-full bg-accent opacity-0 transition-opacity duration-150 data-hover:pointer-events-auto data-hover:opacity-100 data-scrolling:pointer-events-auto data-scrolling:opacity-100 data-scrolling:duration-0 data-[orientation=horizontal]:h-1.5 data-[orientation=vertical]:w-1.5 data-[orientation=horizontal]:[&:not([data-overflow-x])]:hidden data-[orientation=vertical]:[&:not([data-overflow-y])]:hidden";
const THUMB = "rounded-[inherit] bg-muted-foreground/40 data-[orientation=horizontal]:h-full data-[orientation=vertical]:w-full";

/**
 * Area gulir dengan scrollbar tipis yang muncul saat hover/menggulir.
 * Tambahkan `scroll-fill` agar isi mengisi tinggi, `scroll-on-frame` di atas warna frame.
 */
export default function ScrollArea({ children, className, style, onScroll, viewportRef }: Props) {
  const service = useMachine(scrollArea.machine, { id: useId() });
  const api = scrollArea.connect(service, normalizeProps);
  const root = api.getRootProps();
  const viewport = api.getViewportProps();

  return (
    <div {...root} data-midone="scroll-area" className={cn("relative overflow-hidden", className)} style={{ ...root.style, ...style }}>
      <div
        {...viewport}
        ref={viewportRef}
        className="size-full [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        onScroll={(event) => {
          viewport.onScroll?.(event);
          onScroll?.(event);
        }}
      >
        <div {...api.getContentProps()}>{children}</div>
      </div>
      <div {...api.getScrollbarProps({ orientation: "vertical" })} className={SCROLLBAR}>
        <div {...api.getThumbProps({ orientation: "vertical" })} className={THUMB} />
      </div>
      <div {...api.getScrollbarProps({ orientation: "horizontal" })} className={SCROLLBAR}>
        <div {...api.getThumbProps({ orientation: "horizontal" })} className={THUMB} />
      </div>
      <div {...api.getCornerProps()} className="bg-transparent" />
    </div>
  );
}
