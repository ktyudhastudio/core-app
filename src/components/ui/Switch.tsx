import { useId, type ReactNode } from "react";
import { normalizeProps, useMachine } from "@zag-js/react";
import * as zagSwitch from "@zag-js/switch";
import { cn } from "@helpers/cn";

const SIZE = { sm: "h-5 w-10", md: "h-6 w-12" };

interface Props {
  label?: ReactNode;
  size?: keyof typeof SIZE;
  checked?: boolean;
  defaultChecked?: boolean;
  disabled?: boolean;
  name?: string;
  onCheckedChange?: (checked: boolean) => void;
  "aria-label"?: string;
  className?: string;
}

export default function Switch({ label, size = "md", checked, defaultChecked, disabled, name, onCheckedChange, "aria-label": ariaLabel, className }: Props) {
  const service = useMachine(zagSwitch.machine, { id: useId(), checked, defaultChecked, disabled, name, onCheckedChange: (d) => onCheckedChange?.(d.checked) });
  const api = zagSwitch.connect(service, normalizeProps);

  return (
    <label
      {...api.getRootProps()}
      data-midone="switch"
      aria-label={ariaLabel}
      className={cn("inline-flex cursor-pointer items-center gap-3 data-disabled:cursor-not-allowed data-disabled:opacity-50", className)}
    >
      <input {...api.getHiddenInputProps()} />
      <span
        {...api.getControlProps()}
        className={cn(
          "relative block shrink-0 rounded-full border border-input bg-muted transition data-[state=checked]:border-primary data-[state=checked]:bg-primary data-focus-visible:ring-3 data-focus-visible:ring-ring",
          SIZE[size],
        )}
      >
        <span
          {...api.getThumbProps()}
          className="absolute inset-y-0 start-0 block w-1/2 transition-all before:absolute before:inset-0.5 before:rounded-full before:bg-card before:shadow-control data-[state=checked]:start-1/2 data-[state=checked]:before:bg-primary-foreground dark:not-data-[state=checked]:before:bg-foreground"
        />
      </span>
      {label && (
        <span {...api.getLabelProps()} className="select-none">
          {label}
        </span>
      )}
    </label>
  );
}
