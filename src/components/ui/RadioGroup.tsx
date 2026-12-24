import { useId, type ReactNode } from "react";
import * as radio from "@zag-js/radio-group";
import { normalizeProps, useMachine } from "@zag-js/react";
import { cn } from "@helpers/cn";
import { CONTROL_BOX } from "./Checkbox";

export interface RadioItem {
  value: string;
  label: ReactNode;
  description?: ReactNode;
  disabled?: boolean;
}

interface Props {
  items: RadioItem[];
  label?: ReactNode;
  value?: string | null;
  defaultValue?: string;
  name?: string;
  orientation?: "vertical" | "horizontal";
  disabled?: boolean;
  onValueChange?: (value: string | null) => void;
  className?: string;
}

export default function RadioGroup({ items, label, value, defaultValue, name, orientation = "vertical", disabled, onValueChange, className }: Props) {
  const service = useMachine(radio.machine, {
    id: useId(),
    value,
    defaultValue,
    name,
    orientation,
    disabled,
    onValueChange: (d) => onValueChange?.(d.value),
  });
  const api = radio.connect(service, normalizeProps);

  return (
    <div
      {...api.getRootProps()}
      data-midone="radio-group"
      className={cn(
        "flex flex-col gap-2.5 data-[orientation=horizontal]:flex-row data-[orientation=horizontal]:flex-wrap data-[orientation=horizontal]:gap-x-5 [&>[data-part=label]]:basis-full",
        className,
      )}
    >
      {label && (
        <span {...api.getLabelProps()} className="mb-0.5 font-medium">
          {label}
        </span>
      )}
      {items.map((item) => (
        <label key={item.value} {...api.getItemProps(item)} className="inline-flex cursor-pointer items-start gap-3 data-disabled:cursor-not-allowed data-disabled:opacity-50">
          <input {...api.getItemHiddenInputProps(item)} />
          <span
            {...api.getItemControlProps(item)}
            className={cn(
              CONTROL_BOX,
              "mt-0.5 size-4 rounded-full before:size-2 before:rounded-full before:bg-primary before:opacity-0 before:transition data-[state=checked]:border-primary data-[state=checked]:before:opacity-100",
            )}
          />
          <span {...api.getItemTextProps(item)} className="select-none">
            {item.label}
            {item.description && <span className="mt-0.5 block text-xs text-muted-foreground">{item.description}</span>}
          </span>
        </label>
      ))}
    </div>
  );
}
