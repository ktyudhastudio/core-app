import { useId, type ReactNode } from "react";
import { normalizeProps, useMachine } from "@zag-js/react";
import * as tooltip from "@zag-js/tooltip";
import { cn } from "@helpers/cn";
import type { Placement, TriggerProps } from "./zag";

interface Props {
  content: ReactNode;
  trigger: (props: TriggerProps) => ReactNode;
  placement?: Placement;
  className?: string;
}

export default function Tooltip({ content, trigger, placement = "top", className }: Props) {
  const service = useMachine(tooltip.machine, { id: useId(), positioning: { placement }, openDelay: 300, closeDelay: 100 });
  const api = tooltip.connect(service, normalizeProps);

  return (
    <>
      {trigger(api.getTriggerProps())}
      <div {...api.getPositionerProps()} className="z-50">
        <div
          {...api.getContentProps()}
          data-midone="tooltip"
          className={cn(
            "max-w-xs rounded-control border border-border bg-popover px-3 py-1.5 text-xs text-foreground shadow-popup data-[state=open]:animate-in data-[state=open]:fade-in-0",
            className,
          )}
        >
          <div {...api.getArrowProps()} className="[--arrow-size:10px] [--arrow-background:var(--color-popover)]">
            <div {...api.getArrowTipProps()} className="border-s border-t border-border" />
          </div>
          {content}
        </div>
      </div>
    </>
  );
}
