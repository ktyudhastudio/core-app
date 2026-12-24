import type { ComponentProps, ReactNode } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { cn } from "@helpers/cn";

/** Garis baris menjorok + latar sel saat hover/terpilih (tabel di dalam panel) */
export const TABLE_LINES =
  "[&_tr]:border-0 [&_tr]:bg-no-repeat [&_tr]:bg-[length:calc(100%-2rem)_1px] [&_tr]:bg-[position:1rem_100%] [&_thead_tr]:bg-linear-to-r [&_thead_tr]:from-border [&_thead_tr]:to-border [&_tbody_tr:not(:last-child)]:bg-linear-to-r [&_tbody_tr:not(:last-child)]:from-border [&_tbody_tr:not(:last-child)]:to-border [&_tbody_tr]:bg-transparent [&_tbody_tr:hover]:bg-transparent [&_tbody_td]:relative [&_tbody_td]:isolate [&_tbody_td]:before:absolute [&_tbody_td]:before:inset-x-0 [&_tbody_td]:before:inset-y-1 [&_tbody_td]:before:-z-1 [&_tbody_td]:before:transition-colors [&_tbody_td:first-child]:before:start-2 [&_tbody_td:first-child]:before:rounded-s-item [&_tbody_td:last-child]:before:end-2 [&_tbody_td:last-child]:before:rounded-e-item [&_tbody_tr.is-selected>td]:before:bg-primary/5 [&_tbody_tr:hover>td]:before:bg-accent [&_tbody_td:has([aria-expanded=true])]:z-10";

const STYLE = {
  wrap: "relative w-full overflow-x-auto",
  table: { default: "w-full caption-bottom", boxed: "w-full caption-bottom border-separate" },
  spacing: { none: "border-spacing-y-2.5", single: "border-spacing-y-5", double: "border-spacing-y-7" },
  head: "h-11 px-4 align-middle font-medium whitespace-nowrap text-muted-foreground",
  headRow: { default: "border-b border-border", boxed: "" },
  row: { default: "border-b border-border transition-colors last:border-0 hover:bg-accent", boxed: "" },
  cell: {
    default: "px-4 py-3 align-middle whitespace-nowrap",
    boxed:
      "relative px-4 py-3 align-middle whitespace-nowrap border-y border-border bg-card bg-linear-to-b from-transparent to-accent first:rounded-s-box first:border-s last:rounded-e-box last:border-e",
  },
  raised: {
    none: "",
    single:
      "before:absolute before:inset-x-0 first:before:start-2 last:before:end-2 before:-bottom-2.5 before:-z-1 before:h-2.5 before:border-b before:border-border before:bg-card before:opacity-60 before:shadow-box first:before:rounded-bl-box last:before:rounded-br-box first:before:border-s last:before:border-e dark:before:opacity-100",
    double:
      "before:absolute before:inset-x-0 first:before:start-2 last:before:end-2 before:-bottom-2.5 before:-z-1 before:h-2.5 before:border-b before:border-border before:bg-card before:opacity-60 before:shadow-box first:before:rounded-bl-box last:before:rounded-br-box first:before:border-s last:before:border-e dark:before:opacity-100 after:absolute after:inset-x-0 first:after:start-4.5 last:after:end-4.5 after:-bottom-[1.1rem] after:-z-2 after:h-2 after:border-b after:border-border after:bg-card after:opacity-40 after:shadow-box first:after:rounded-bl-box last:after:rounded-br-box first:after:border-s last:after:border-e dark:after:opacity-80",
  },
  align: { start: "text-start", center: "text-center", end: "text-end" },
};

type Align = keyof typeof STYLE.align;

export interface Column<T> {
  key: string;
  label: ReactNode;
  align?: Align;
  render?: (row: T) => ReactNode;
}

interface Props<T> {
  columns: Column<T>[];
  rows: T[];
  /** boxed: tiap baris berupa kartu terpisah */
  variant?: "default" | "boxed";
  raised?: keyof typeof STYLE.raised;
  rowKey?: (row: T, index: number) => string | number;
  className?: string;
}

/** Tabel sederhana berbasis definisi kolom */
export default function Table<T extends object>({ columns, rows, variant = "default", raised = "none", rowKey, className }: Props<T>) {
  const boxed = variant === "boxed";

  return (
    <div data-midone="table" className={cn(STYLE.wrap, className)}>
      <table className={cn(STYLE.table[variant], boxed && STYLE.spacing[raised])}>
        <thead>
          <tr className={STYLE.headRow[variant]}>
            {columns.map((c) => (
              <th key={c.key} className={cn(STYLE.head, STYLE.align[c.align ?? "start"])}>
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={rowKey ? rowKey(row, i) : i} className={STYLE.row[variant]}>
              {columns.map((c) => (
                <td key={c.key} className={cn(STYLE.cell[variant], boxed && STYLE.raised[raised], STYLE.align[c.align ?? "start"])}>
                  {c.render ? c.render(row) : String((row as Record<string, unknown>)[c.key] ?? "")}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ===== Bagian tabel data (markup halaman Records Midone) ===== */

/** <table> data di dalam panel; bungkus dengan `overflow-x-auto` */
export function DataTable({ className, ...props }: ComponentProps<"table">) {
  return <table data-midone="data-table" className={cn("w-full text-sm whitespace-nowrap", TABLE_LINES, className)} {...props} />;
}

/** Baris judul kolom */
export function DataTableHeadRow({ className, ...props }: ComponentProps<"tr">) {
  return <tr className={cn("text-xs text-muted-foreground", className)} {...props} />;
}

export type SortDir = 1 | -1;
export interface Sort {
  key: string;
  dir: SortDir;
}

interface ThProps extends Omit<ComponentProps<"th">, "align"> {
  align?: Align;
  /** aktifkan pengurutan untuk kolom ini */
  sortKey?: string;
  sort?: Sort;
  onSort?: (key: string) => void;
}

export function Th({ align = "start", sortKey, sort, onSort, className, children, ...props }: ThProps) {
  const active = sortKey !== undefined && sort?.key === sortKey;

  return (
    <th
      aria-sort={active ? (sort.dir === 1 ? "ascending" : "descending") : undefined}
      className={cn("h-10 px-3 font-medium first:ps-4 last:pe-4", STYLE.align[align], align === "end" && "max-md:sticky max-md:end-0 max-md:z-10 max-md:bg-card max-md:shadow-[-10px_0_8px_-8px_rgb(0_0_0/0.1)]", className)}
      {...props}
    >
      {sortKey ? (
        <button type="button" onClick={() => onSort?.(sortKey)} className={cn("inline-flex cursor-pointer items-center gap-1 hover:text-foreground", active && "text-foreground")}>
          {children}
          {active ? sort.dir === 1 ? <ArrowUp className="size-3" /> : <ArrowDown className="size-3" /> : <ArrowUpDown className="size-3 opacity-50" />}
        </button>
      ) : (
        children
      )}
    </th>
  );
}

/** Urutan klik kolom: kolom baru mulai dari `dir` awal, kolom sama dibalik */
export const nextSort = (sort: Sort, key: string, initial: SortDir = -1): Sort => (sort.key === key ? { key, dir: sort.dir === 1 ? -1 : 1 } : { key, dir: initial });

export const DENSITIES = ["Comfortable", "Compact"] as const;
export type Density = (typeof DENSITIES)[number];

interface TdProps extends Omit<ComponentProps<"td">, "align"> {
  align?: Align;
  density?: Density;
}

export function Td({ align = "start", density = "Comfortable", className, ...props }: TdProps) {
  return <td className={cn("px-3 first:ps-4 last:pe-4", density === "Compact" ? "py-1.5" : "py-3", STYLE.align[align], align === "end" && "max-md:sticky max-md:end-0 max-md:z-10 max-md:bg-card max-md:shadow-[-10px_0_8px_-8px_rgb(0_0_0/0.1)]", className)} {...props} />;
}

/** Pesan saat tidak ada baris (di bawah tabel) */
export function DataTableEmpty({ children }: { children: ReactNode }) {
  return <p className="px-5 py-12 text-center text-muted-foreground">{children}</p>;
}
