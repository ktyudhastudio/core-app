import type { ReactNode } from "react";
import { cn } from "@helpers/cn";
import Box, { BOX_PANEL, PANEL } from "./Box";

interface Props {
  title?: ReactNode;
  subtitle?: ReactNode;
  /** elemen di kanan judul (tautan, filter, ...) */
  action?: ReactNode;
  className?: string;
  bodyClassName?: string;
  children: ReactNode;
}

/** Panel Midone: Box redup dengan judul, isi di lapisan kartu */
export default function Card({ title, subtitle, action, className, bodyClassName, children }: Props) {
  return (
    <Box className={cn(BOX_PANEL, "min-w-0", className)}>
      {(title || action) && (
        <div className="flex min-h-8 flex-wrap items-center justify-between gap-3 px-3">
          <div className="flex items-baseline gap-3">
            <h2 className="font-medium text-foreground">{title}</h2>
            {subtitle && <span className="text-xs text-muted-foreground">{subtitle}</span>}
          </div>
          {action}
        </div>
      )}
      <div className={cn(PANEL, "flex-1 p-4", bodyClassName)}>{children}</div>
    </Box>
  );
}
