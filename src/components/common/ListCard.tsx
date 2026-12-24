import type { ReactNode } from "react";
import Box, { BOX_PANEL, PANEL } from "@components/ui/Box";
import Pagination from "@components/ui/Pagination";
import StateView from "@components/common/StateView";
import Skeleton from "@components/ui/Skeleton";
import { DataTable } from "@components/ui/Table";
import { cn } from "@helpers/cn";
import type { Pagination as PageInfo } from "@lib/swr/types";

interface Props {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
  toolbar?: ReactNode;
  loading?: boolean;
  error?: string;
  empty?: boolean;
  emptyText?: string;
  page?: PageInfo;
  onPage?: (page: number) => void;
  /** isi <thead>/<tbody> tabel */
  children: ReactNode;
}

/** Placeholder baris saat data pertama dimuat */
export function TableSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div role="status" aria-label="Loading" className="divide-y divide-border">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex items-center gap-3 px-4 py-3.5" style={{ opacity: 1 - i * 0.12 }}>
          <Skeleton className="size-9 shrink-0 rounded-full" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-3.5 w-1/3" />
            <Skeleton className="h-3 w-1/2" />
          </div>
          <Skeleton className="hidden h-3.5 w-20 sm:block" />
          <Skeleton className="h-8 w-16" />
        </div>
      ))}
    </div>
  );
}

/** Kartu daftar standar: judul + aksi, toolbar, tabel, status kosong/galat, paginasi */
export default function ListCard({ title, description, actions, toolbar, loading, error, empty, emptyText = "Nothing here yet.", page, onPage, children }: Props) {
  return (
    <Box className={cn("flex flex-col gap-2 p-2 pt-2", BOX_PANEL)}>
      <div className="flex min-h-8 flex-wrap items-center justify-between gap-3 px-3">
        <div className="flex items-baseline gap-3">
          <h1 className="font-medium text-foreground">{title}</h1>
          {description && <span className="text-xs text-muted-foreground">{description}</span>}
        </div>
        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </div>
      <div className={cn("overflow-hidden", PANEL)}>
        {toolbar && <div className="flex flex-wrap items-center gap-2 border-b border-border p-3">{toolbar}</div>}
        {error ? (
          <StateView kind="error" title="Couldn't load data" text={error} />
        ) : loading && empty ? (
          <TableSkeleton />
        ) : empty ? (
          <StateView title={emptyText} />
        ) : (
          <div className={cn("overflow-x-auto transition-opacity", loading && "opacity-60")}>
            <DataTable>{children}</DataTable>
          </div>
        )}
        {page && page.last_page > 1 && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border p-3">
            <span className="text-sm text-muted-foreground">
              {page.from}–{page.to} of {page.total}
            </span>
            <Pagination count={page.total} pageSize={page.per_page} page={page.current_page} onPageChange={onPage} />
          </div>
        )}
      </div>
    </Box>
  );
}
