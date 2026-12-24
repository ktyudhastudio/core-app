import { useId, type ReactNode } from "react";
import * as popover from "@zag-js/popover";
import { normalizeProps, useMachine } from "@zag-js/react";
import { cn } from "@helpers/cn";
import { FLOATING } from "./tones";
import { renderContent, type Content, type Placement, type TriggerProps } from "./zag";

interface Props {
  trigger: (props: TriggerProps) => ReactNode;
  title?: ReactNode;
  description?: ReactNode;
  children?: Content;
  placement?: Placement;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

/** Panel melayang berpanah */
export default function Popover({ trigger, title, description, children, placement = "bottom", open, onOpenChange, className }: Props) {
  const service = useMachine(popover.machine, {
    id: useId(),
    open,
    positioning: { placement },
    onOpenChange: (details) => onOpenChange?.(details.open),
  });
  const api = popover.connect(service, normalizeProps);

  return (
    <>
      {trigger(api.getTriggerProps())}
      <div {...api.getPositionerProps()} className="z-50">
        <div {...api.getContentProps()} data-midone="popover" className={cn("w-72 p-4", FLOATING, className)}>
          <div {...api.getArrowProps()} className="[--arrow-size:10px] [--arrow-background:var(--color-popover)]">
            <div {...api.getArrowTipProps()} className="border-s border-t border-border" />
          </div>
          {title && (
            <div {...api.getTitleProps()} className="text-base font-medium">
              {title}
            </div>
          )}
          {description && (
            <div {...api.getDescriptionProps()} className="mt-1 text-muted-foreground">
              {description}
            </div>
          )}
          {children && <div className={title || description ? "mt-3" : undefined}>{renderContent(children, () => api.setOpen(false))}</div>}
        </div>
      </div>
    </>
  );
}
