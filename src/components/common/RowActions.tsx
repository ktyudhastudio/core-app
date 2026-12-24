import type { ReactNode } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { cn } from "@helpers/cn";

const BUTTON =
  "flex size-8 cursor-pointer items-center justify-center rounded-item text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring [&>svg]:size-4";

export function IconAction({ label, className, children, ...props }: { label: string; className?: string; children: ReactNode; onClick?: () => void; disabled?: boolean }) {
  return (
    <button type="button" aria-label={label} title={label} className={cn(BUTTON, className)} {...props}>
      {children}
    </button>
  );
}

/** Aksi baris tabel: aksi tambahan + ubah + hapus */
export default function RowActions({ onEdit, onDelete, children }: { onEdit?: () => void; onDelete?: () => void; children?: ReactNode }) {
  return (
    <div className="flex items-center justify-end gap-0.5">
      {children}
      {onEdit && (
        <IconAction label="Edit" onClick={onEdit}>
          <Pencil />
        </IconAction>
      )}
      {onDelete && (
        <IconAction label="Delete" className="hover:bg-danger/10 hover:text-danger" onClick={onDelete}>
          <Trash2 />
        </IconAction>
      )}
    </div>
  );
}
