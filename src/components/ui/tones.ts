/** Varian warna yang dipakai bersama oleh Button, Badge, dsb. */
export type Tone = "primary" | "secondary" | "success" | "danger" | "pending" | "warning";
export type Variant = Tone | "ghost";
export type Look = "filled" | "outline" | "flat" | "text";
export type Size = "sm" | "md" | "lg" | "xl";

export const TONES: Tone[] = ["primary", "secondary", "success", "danger", "pending", "warning"];

/** Isi 40% + tepi 90% — legend, segmen donut, progress */
export const SLICE: Record<Tone, string> = {
  primary: "border-primary/90 bg-primary/40",
  secondary: "border-secondary/90 bg-secondary/40",
  success: "border-success/90 bg-success/40",
  pending: "border-pending/90 bg-pending/40",
  warning: "border-warning/90 bg-warning/40",
  danger: "border-danger/90 bg-danger/40",
};

/** Ukuran kontrol (input, select, date picker) */
export const CONTROL_SIZE: Record<Size, string> = {
  sm: "h-8 text-xs",
  md: "h-9 text-sm",
  lg: "h-10 text-base",
  xl: "h-12 text-lg",
};

/** Dasar semua kontrol isian */
export const CONTROL =
  "flex w-full min-w-0 rounded-control border border-input bg-card shadow-control transition-shadow outline-none placeholder:text-muted-foreground focus-visible:ring-3 focus-visible:ring-ring aria-invalid:border-danger aria-invalid:ring-danger/20 disabled:cursor-not-allowed disabled:opacity-50";

/** Permukaan melayang (popover, menu, select, date picker) */
export const FLOATING =
  "rounded-box border border-border bg-popover text-foreground shadow-popup outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95";

/** Item dalam daftar melayang */
export const LIST_ITEM =
  "flex cursor-pointer items-center gap-2.5 rounded-item px-2.5 py-1.5 outline-none select-none data-highlighted:bg-accent data-disabled:cursor-not-allowed data-disabled:opacity-50";
