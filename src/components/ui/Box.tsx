import type { ComponentProps } from "react";
import { cn } from "@helpers/cn";

const RAISED = { none: "", single: "mb-2.5 box-stack", double: "mb-5 box-stack-2" };

interface Props extends ComponentProps<"div"> {
  /** tumpukan kartu di bawah box */
  raised?: keyof typeof RAISED;
}

/** Permukaan kartu dasar */
export default function Box({ raised = "none", className, ...props }: Props) {
  return (
    <div
      data-midone="box"
      className={cn(
        "relative rounded-box border border-border bg-card bg-linear-to-b from-transparent to-accent p-5 shadow-box outline-none",
        RAISED[raised],
        className,
      )}
      {...props}
    />
  );
}

/** Box bergaya panel (dipakai Card): latar redup tanpa gradasi */
export const BOX_PANEL = "flex flex-col gap-2 bg-muted/12 from-transparent to-transparent p-2 pt-2";

/** Lapisan isi di dalam panel */
export const PANEL = "rounded-[calc(var(--radius-box)-0.25rem)] border border-border bg-card";

/** Pemisah antarbagian di dalam panel */
export const PANEL_DIVIDER = "relative before:pointer-events-none before:absolute before:inset-x-4 before:top-0 before:h-px before:bg-border";
export const PANEL_DIVIDER_DASHED =
  "relative before:pointer-events-none before:absolute before:inset-x-4 before:top-0 before:border-t before:border-dashed before:border-border";
