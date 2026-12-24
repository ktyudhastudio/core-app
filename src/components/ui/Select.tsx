import { useId, useMemo, type ReactNode } from "react";
import { Check, ChevronDown } from "lucide-react";
import { normalizeProps, useMachine } from "@zag-js/react";
import * as select from "@zag-js/select";
import { cn } from "@helpers/cn";
import { CONTROL_SIZE, FLOATING, LIST_ITEM, type Size } from "./tones";

export interface SelectItem {
  value: string;
  label: string;
  disabled?: boolean;
}

interface Props {
  items: SelectItem[];
  label?: ReactNode;
  placeholder?: string;
  value?: string | null;
  defaultValue?: string;
  name?: string;
  disabled?: boolean;
  size?: Size;
  onValueChange?: (value: string | null) => void;
  className?: string;
}

/** Select bergaya (daftar melayang) dengan <select> tersembunyi untuk form */
export default function Select({ items, label, placeholder = "Select", value, defaultValue, name, disabled, size = "md", onValueChange, className }: Props) {
  const collection = useMemo(() => select.collection({ items }), [items]);
  const service = useMachine(select.machine, {
    id: useId(),
    collection,
    value: value === undefined ? undefined : value === null ? [] : [value],
    defaultValue: defaultValue ? [defaultValue] : undefined,
    name,
    disabled,
    onValueChange: (d) => onValueChange?.(d.value[0] ?? null),
  });
  const api = select.connect(service, normalizeProps);

  return (
    <div {...api.getRootProps()} data-midone="select" className={cn("flex w-full flex-col gap-2", className)}>
      {label && (
        <label {...api.getLabelProps()} className="font-medium">
          {label}
        </label>
      )}
      <div {...api.getControlProps()} className="relative">
        <button
          {...api.getTriggerProps()}
          className={cn(
            "flex w-full cursor-pointer items-center gap-2 rounded-control border border-input bg-card px-3 text-start shadow-control transition-shadow outline-none focus-visible:ring-3 focus-visible:ring-ring data-placeholder-shown:text-muted-foreground data-disabled:cursor-not-allowed data-disabled:opacity-50",
            CONTROL_SIZE[size],
          )}
        >
          <span {...api.getValueTextProps()} className="flex-1 truncate">
            {api.valueAsString || placeholder}
          </span>
          <span {...api.getIndicatorProps()} className="flex shrink-0 text-muted-foreground transition data-[state=open]:rotate-180 [&>svg]:size-4">
            <ChevronDown />
          </span>
        </button>
      </div>
      <div {...api.getPositionerProps()} className="z-50">
        <div {...api.getContentProps()} className={cn("max-h-72 min-w-(--reference-width) overflow-y-auto p-1.5", FLOATING)}>
          {items.map((item) => (
            <div key={item.value} {...api.getItemProps({ item })} className={LIST_ITEM}>
              <span {...api.getItemTextProps({ item })} className="flex-1">
                {item.label}
              </span>
              <span {...api.getItemIndicatorProps({ item })} className="flex text-primary [&>svg]:size-3.5">
                <Check strokeWidth={2.5} />
              </span>
            </div>
          ))}
        </div>
      </div>
      <select {...api.getHiddenSelectProps()}>
        {items.map((item) => (
          <option key={item.value} value={item.value}>
            {item.label}
          </option>
        ))}
      </select>
    </div>
  );
}
