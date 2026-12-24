import type { ComponentProps } from "react";
import { cn } from "@helpers/cn";
import type { Look, Variant } from "./tones";

const FILLED_SHINE = "before:from-white/8 before:to-white/8 dark:before:from-white/12 dark:before:to-transparent";

const STYLE = {
  base: "relative isolate inline-flex items-center justify-center gap-1 whitespace-nowrap rounded-item px-2 py-0.5 text-xs font-medium [&_svg]:size-3.5 [&_svg]:shrink-0 before:absolute before:-z-1 before:rounded-[inherit]",
  look: {
    filled: "shadow-raised before:inset-0 before:bg-linear-to-b",
    outline: "shadow-control bg-card before:inset-0 before:border",
    flat: "shadow-none before:inset-0",
    text: "shadow-none bg-transparent before:hidden",
  },
  variant: {
    filled: {
      primary: `bg-primary text-primary-foreground ${FILLED_SHINE}`,
      secondary: `bg-secondary text-secondary-foreground ${FILLED_SHINE}`,
      success: `bg-success text-success-foreground ${FILLED_SHINE}`,
      danger: `bg-danger text-danger-foreground ${FILLED_SHINE}`,
      pending: `bg-pending text-pending-foreground ${FILLED_SHINE}`,
      warning: `bg-warning text-warning-foreground ${FILLED_SHINE}`,
      ghost: "bg-card text-foreground before:from-transparent",
    },
    outline: {
      primary: "text-primary before:border-primary/30 before:bg-primary/10",
      secondary: "text-secondary before:border-secondary/30 before:bg-secondary/10",
      success: "text-success before:border-success/30 before:bg-success/10",
      danger: "text-danger before:border-danger/30 before:bg-danger/10",
      pending: "text-pending before:border-pending/30 before:bg-pending/10",
      warning: "text-warning before:border-warning/30 before:bg-warning/10",
      ghost: "text-foreground before:border-input",
    },
    flat: {
      primary: "bg-primary text-primary-foreground",
      secondary: "bg-secondary text-secondary-foreground",
      success: "bg-success text-success-foreground",
      danger: "bg-danger text-danger-foreground",
      pending: "bg-pending text-pending-foreground",
      warning: "bg-warning text-warning-foreground",
      ghost: "bg-muted text-foreground",
    },
    text: {
      primary: "text-primary",
      secondary: "text-secondary",
      success: "text-success",
      danger: "text-danger",
      pending: "text-pending",
      warning: "text-warning",
      ghost: "text-foreground",
    },
  },
};

interface Props extends ComponentProps<"span"> {
  variant?: Variant;
  look?: Look;
}

export default function Badge({ variant = "primary", look = "filled", className, ...props }: Props) {
  return <span data-midone="badge" className={cn(STYLE.base, STYLE.look[look], STYLE.variant[look][variant], className)} {...props} />;
}
