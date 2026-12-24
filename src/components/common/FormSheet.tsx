import type { FormEvent, ReactNode } from "react";
import Button from "@components/ui/Button";
import Sheet from "@components/ui/Sheet";
import { progressive } from "@helpers/progressive";

interface Props {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  description?: ReactNode;
  submitLabel?: string;
  pending?: boolean;
  /** tombol simpan nonaktif tanpa label "Saving..." */
  disabled?: boolean;
  onSubmit: () => void;
  children: ReactNode;
}

/** Sheet samping berisi formulir dengan tombol Cancel/Save */
export default function FormSheet({ open, onClose, title, description, submitLabel = "Save changes", pending, disabled, onSubmit, children }: Props) {
  const submit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit();
  };

  return (
    <Sheet title={title} description={description} open={open} onOpenChange={(next) => !next && onClose()} maximizable className="max-w-md">
      {open && (
        <form onSubmit={submit} noValidate className="flex h-full flex-col gap-5">
          <div className="flex flex-1 flex-col gap-5">{children}</div>
          <div className="flex justify-end gap-2">
            <Button look="outline" variant="ghost" disabled={pending} onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={pending || disabled}>
              {pending ? progressive(submitLabel) : submitLabel}
            </Button>
          </div>
        </form>
      )}
    </Sheet>
  );
}
