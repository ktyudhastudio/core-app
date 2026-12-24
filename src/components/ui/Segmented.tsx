import { cn } from "@helpers/cn";

export const SEGMENTED = "grid auto-cols-fr grid-flow-col rounded-control border border-border bg-muted/60 p-[3px]";
/** Di dalam panel tanpa latar redup */
export const SEGMENTED_IN_PANEL = "grid auto-cols-fr grid-flow-col rounded-control border border-border p-[3px]";
export const SEGMENT =
  "grid h-6 cursor-pointer place-items-center rounded-item px-3 text-xs text-muted-foreground transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring hover:text-foreground aria-selected:bg-card aria-selected:font-medium aria-selected:text-foreground aria-selected:shadow-control aria-selected:ring-1 aria-selected:ring-input dark:aria-selected:bg-input";

interface Props<T extends string> {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
  inPanel?: boolean;
  className?: string;
}

/** Pilihan bersegmen (tablist) */
export default function Segmented<T extends string>({ label, options, value, onChange, inPanel, className }: Props<T>) {
  return (
    <div role="tablist" aria-label={label} className={cn(inPanel ? SEGMENTED_IN_PANEL : SEGMENTED, className)}>
      {options.map((option) => (
        <button key={option} type="button" role="tab" aria-selected={value === option} className={SEGMENT} onClick={() => onChange(option)}>
          <span className="col-start-1 row-start-1">{option}</span>
          {/* lebar tetap saat teks menjadi tebal */}
          <span aria-hidden="true" className="invisible col-start-1 row-start-1 font-medium">
            {option}
          </span>
        </button>
      ))}
    </div>
  );
}
