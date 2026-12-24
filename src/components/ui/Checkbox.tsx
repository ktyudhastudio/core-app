import { useId, type ReactNode } from "react";
import * as checkbox from "@zag-js/checkbox";
import { normalizeProps, useMachine } from "@zag-js/react";
import { cn } from "@helpers/cn";

interface Props {
  label?: ReactNode;
  checked?: boolean | "indeterminate";
  defaultChecked?: boolean;
  disabled?: boolean;
  name?: string;
  value?: string;
  onCheckedChange?: (checked: boolean | "indeterminate") => void;
  "aria-label"?: string;
  className?: string;
}

export const CONTROL_BOX =
  "relative flex shrink-0 items-center justify-center border border-input bg-card shadow-control transition data-focus-visible:ring-3 data-focus-visible:ring-ring";

export default function Checkbox({ label, checked, defaultChecked, disabled, name, value, onCheckedChange, "aria-label": ariaLabel, className }: Props) {
  const service = useMachine(checkbox.machine, {
    id: useId(),
    checked,
    defaultChecked,
    disabled,
    name,
    value,
    onCheckedChange: (d) => onCheckedChange?.(d.checked),
  });
  const api = checkbox.connect(service, normalizeProps);

  return (
    <label
      {...api.getRootProps()}
      data-midone="checkbox"
      aria-label={ariaLabel}
      className={cn("inline-flex cursor-pointer items-center gap-3 data-disabled:cursor-not-allowed data-disabled:opacity-50", className)}
    >
      <input {...api.getHiddenInputProps()} />
      <span
        {...api.getControlProps()}
        className={cn(
          CONTROL_BOX,
          "size-4 rounded-[calc(var(--radius-item)-2px)] data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground data-[state=indeterminate]:border-primary data-[state=indeterminate]:bg-primary data-[state=indeterminate]:text-primary-foreground",
        )}
      >
        <span {...api.getIndicatorProps()} className="flex size-3 [&>svg]:size-3 [&>svg]:stroke-3">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
            <path d={api.indeterminate ? "M5 12h14" : "M20 6 9 17l-5-5"} />
          </svg>
        </span>
      </span>
      {label && (
        <span {...api.getLabelProps()} className="select-none">
          {label}
        </span>
      )}
    </label>
  );
}
