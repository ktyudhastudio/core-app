import type { ReactNode } from "react";
import { cn } from "@helpers/cn";

interface Props {
  label?: ReactNode;
  htmlFor?: string;
  description?: ReactNode;
  /** pesan galat menggantikan deskripsi dan mewarnai label */
  error?: ReactNode;
  children: ReactNode;
  className?: string;
}

/** Pembungkus label + kontrol + deskripsi/galat */
export default function Field({ label, htmlFor, description, error, children, className }: Props) {
  return (
    <div data-midone="field" data-invalid={error ? "" : undefined} className={cn("flex w-full flex-col gap-2 data-invalid:[&_[data-part=label]]:text-danger", className)}>
      {label && (
        <label data-part="label" htmlFor={htmlFor} className="font-medium">
          {label}
        </label>
      )}
      {children}
      {error ? (
        <p data-part="error" className="text-sm text-danger">
          {error}
        </p>
      ) : (
        description && (
          <p data-part="description" className="text-sm leading-normal text-muted-foreground">
            {description}
          </p>
        )
      )}
    </div>
  );
}
