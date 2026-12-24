import { useId, type ReactNode } from "react";
import { normalizeProps, useMachine } from "@zag-js/react";
import * as slider from "@zag-js/slider";
import { cn } from "@helpers/cn";

interface Props<V extends number | number[]> {
  label?: ReactNode;
  value?: V;
  defaultValue?: V;
  min?: number;
  max?: number;
  step?: number;
  showValue?: boolean;
  name?: string;
  disabled?: boolean;
  onValueChange?: (value: V) => void;
  className?: string;
}

const toArray = (v?: number | number[]) => (v === undefined ? undefined : Array.isArray(v) ? v : [v]);

/** Satu nilai (number) atau rentang (number[]) */
export default function Slider<V extends number | number[]>({ label, value, defaultValue, min = 0, max = 100, step = 1, showValue = true, name, disabled, onValueChange, className }: Props<V>) {
  const single = !Array.isArray(value ?? defaultValue);
  const service = useMachine(slider.machine, {
    id: useId(),
    value: toArray(value),
    defaultValue: toArray(defaultValue) ?? [min],
    min,
    max,
    step,
    name,
    disabled,
    onValueChange: (d) => onValueChange?.((single ? d.value[0] : d.value) as V),
  });
  const api = slider.connect(service, normalizeProps);

  return (
    <div {...api.getRootProps()} data-midone="slider" className={cn("flex w-full flex-col gap-3 data-disabled:opacity-50", className)}>
      {(label || showValue) && (
        <div className="flex items-center justify-between text-xs">
          {label && (
            <label {...api.getLabelProps()} className="font-medium">
              {label}
            </label>
          )}
          {showValue && (
            <output {...api.getValueTextProps()} className="text-muted-foreground tabular-nums">
              {api.value.join("–")}
            </output>
          )}
        </div>
      )}
      <div {...api.getControlProps()} className="relative flex h-4 items-center">
        <div {...api.getTrackProps()} className="relative h-1.5 w-full overflow-hidden rounded-full bg-muted">
          <div {...api.getRangeProps()} className="absolute h-full rounded-full bg-primary" />
        </div>
        {api.value.map((_, index) => (
          <div
            key={index}
            {...api.getThumbProps({ index })}
            className="size-4 cursor-grab rounded-full border-2 border-primary bg-card shadow-control outline-none data-dragging:cursor-grabbing data-focus-visible:ring-3 data-focus-visible:ring-ring"
          >
            <input {...api.getHiddenInputProps({ index })} />
          </div>
        ))}
      </div>
    </div>
  );
}
