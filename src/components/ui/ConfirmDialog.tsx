import { useId, type ReactNode } from "react";
import { createPortal } from "react-dom";
import * as dialog from "@zag-js/dialog";
import { normalizeProps, useMachine } from "@zag-js/react";
import { progressive } from "@helpers/progressive";
import Button from "./Button";

interface Props {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  description?: ReactNode;
  confirmLabel?: string;
  danger?: boolean;
  pending?: boolean;
  onConfirm: () => void;
}

/** Dialog konfirmasi di tengah layar (mis. hapus data) */
export default function ConfirmDialog({ open, onClose, title, description, confirmLabel = "Confirm", danger, pending, onConfirm }: Props) {
  const service = useMachine(dialog.machine, { id: useId(), open, role: "alertdialog", onOpenChange: (d) => !d.open && onClose() });
  const api = dialog.connect(service, normalizeProps);

  return createPortal(
    open && (
      <div className="contents">
        <div {...api.getBackdropProps()} className="fixed inset-0 z-70 bg-overlay backdrop-blur-xs data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <div {...api.getPositionerProps()} className="fixed inset-0 z-70 flex items-center justify-center p-4">
          <div
            {...api.getContentProps()}
            data-midone="dialog"
            className="w-full max-w-md rounded-box border border-border bg-popover p-6 text-foreground shadow-popup outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95"
          >
            <h2 {...api.getTitleProps()} className="text-lg font-medium">
              {title}
            </h2>
            {description && (
              <p {...api.getDescriptionProps()} className="mt-2 text-muted-foreground">
                {description}
              </p>
            )}
            <div className="mt-6 flex justify-end gap-2">
              <Button look="outline" variant="ghost" disabled={pending} onClick={onClose}>
                Cancel
              </Button>
              <Button variant={danger ? "danger" : "primary"} disabled={pending} onClick={onConfirm}>
                {pending ? progressive(confirmLabel) : confirmLabel}
              </Button>
            </div>
          </div>
        </div>
      </div>
    ),
    document.body,
  );
}
