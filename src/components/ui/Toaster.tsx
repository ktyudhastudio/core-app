import { useId } from "react";
import { X } from "lucide-react";
import { normalizeProps, useMachine } from "@zag-js/react";
import * as toast from "@zag-js/toast";
import { cn } from "@helpers/cn";

/** Panggil `toaster.success({ title })`, `toaster.error(...)`, `toaster.create({ title, type })` dari mana saja */
export const toaster = toast.createStore({ placement: "bottom-end", overlap: true, gap: 16, max: 5 });

const ROOT =
  "relative flex w-sm max-w-[calc(100vw-2rem)] flex-col gap-1 rounded-box border border-border bg-popover py-4 ps-7 pe-5 text-foreground shadow-popup [translate:var(--x)_var(--y)] [scale:var(--scale)] [z-index:var(--z-index)] [height:var(--height)] [opacity:var(--opacity)] [will-change:translate,opacity,scale] [transition:translate_400ms,scale_400ms,opacity_400ms,height_400ms,box-shadow_200ms] [transition-timing-function:cubic-bezier(0.21,1.02,0.73,1)] data-[state=closed]:[transition:translate_400ms,scale_400ms,opacity_200ms] before:absolute before:inset-y-4 before:start-3 before:w-1 before:rounded-full before:bg-input data-[type=success]:before:bg-success data-[type=error]:before:bg-danger data-[type=warning]:before:bg-warning data-[type=info]:before:bg-primary data-[type=loading]:before:bg-pending";

function Toast({ value, parent, index }: { value: toast.Props; parent: toast.GroupService; index: number }) {
  const service = useMachine(toast.machine, { ...value, parent, index });
  const api = toast.connect(service, normalizeProps);

  return (
    <div {...api.getRootProps()} className={ROOT}>
      <span {...api.getGhostBeforeProps()} />
      <div {...api.getTitleProps()} className="pe-6 font-medium">
        {api.title}
      </div>
      {api.description && (
        <div {...api.getDescriptionProps()} className="text-muted-foreground">
          {api.description}
        </div>
      )}
      <button
        {...api.getCloseTriggerProps()}
        className="absolute end-3 top-3 flex size-6 cursor-pointer items-center justify-center rounded-item text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring [&>svg]:size-3.5"
      >
        <X />
      </button>
      <span {...api.getGhostAfterProps()} />
    </div>
  );
}

/** Pasang sekali di root aplikasi */
export default function Toaster({ className }: { className?: string }) {
  const service = useMachine(toast.group.machine, { id: useId(), store: toaster });
  const api = toast.group.connect(service, normalizeProps);

  return (
    <div {...api.getGroupProps()} data-midone="toaster" className={cn("z-80", className)}>
      {api.getToasts().map((value, index) => (
        <Toast key={value.id} value={value} parent={service} index={index} />
      ))}
    </div>
  );
}
