import { cn } from "@helpers/cn";

const percent = (value: number, max: number) => Math.round(Math.min(100, Math.max(0, (value / max) * 100)));

interface Props {
  value: number;
  max?: number;
  label?: string;
  showValue?: boolean;
  className?: string;
}

export default function Progress({ value, max = 100, label, showValue = true, className }: Props) {
  const pct = percent(value, max);

  return (
    <div data-midone="progress" role="progressbar" aria-valuemin={0} aria-valuemax={max} aria-valuenow={value} aria-label={label} className={cn("flex w-full flex-col gap-2", className)}>
      {(label || showValue) && (
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium">{label}</span>
          {showValue && <span className="text-muted-foreground tabular-nums">{pct}%</span>}
        </div>
      )}
      <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
        <div className="h-full rounded-full border border-primary/90 bg-primary/40 transition-all duration-500" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

const CIRCLE_SIZE = { sm: "size-10 [&>span]:text-[0.625rem]", md: "size-14", lg: "size-20" };

export function ProgressCircle({ value, max = 100, label, showValue = true, size = "md", className }: Props & { size?: keyof typeof CIRCLE_SIZE }) {
  const pct = percent(value, max);

  return (
    <div
      data-midone="progress-circle"
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-label={label}
      className={cn("relative inline-flex shrink-0 items-center justify-center", CIRCLE_SIZE[size], className)}
    >
      <svg viewBox="0 0 36 36" className="absolute inset-0 size-full -rotate-90">
        <circle cx="18" cy="18" r="15.915" fill="none" strokeWidth="3" className="stroke-muted" />
        <circle cx="18" cy="18" r="15.915" fill="none" strokeWidth="3" strokeDasharray="100" strokeDashoffset={100 - pct} className="stroke-primary/90 transition-all duration-500 [stroke-linecap:round]" />
        <circle
          cx="18"
          cy="18"
          r="15.915"
          fill="none"
          strokeWidth="2"
          strokeDasharray="100"
          strokeDashoffset={100 - pct}
          className="stroke-[color-mix(in_oklab,var(--color-primary)_40%,var(--color-card))] transition-all duration-500 [stroke-linecap:round]"
        />
      </svg>
      {showValue && <span className="text-xs font-medium tabular-nums">{pct}%</span>}
    </div>
  );
}
