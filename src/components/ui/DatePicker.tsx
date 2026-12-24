import { Fragment, useId, type ReactNode } from "react";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import * as datePicker from "@zag-js/date-picker";
import { normalizeProps, useMachine } from "@zag-js/react";
import { cn } from "@helpers/cn";
import { CONTROL, CONTROL_SIZE, FLOATING, type Size } from "./tones";

const PRESETS = [
  { value: "last7Days", label: "Last 7 days" },
  { value: "last30Days", label: "Last 30 days" },
  { value: "thisMonth", label: "This month" },
  { value: "lastMonth", label: "Last month" },
  { value: "thisYear", label: "This year" },
  { value: "lastYear", label: "Last year" },
] as const;

const ICON_BUTTON =
  "size-8 flex cursor-pointer items-center justify-center rounded-item text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring data-disabled:cursor-not-allowed data-disabled:opacity-50 [&>svg]:size-4";
const CELL =
  "flex cursor-pointer items-center justify-center rounded-item outline-none focus-visible:ring-3 focus-visible:ring-ring hover:bg-accent data-selected:bg-primary data-selected:text-primary-foreground data-disabled:cursor-not-allowed data-disabled:opacity-50";

interface Props {
  label?: ReactNode;
  /** "YYYY-MM-DD", atau "YYYY-MM-DD/YYYY-MM-DD" bila `range` */
  value?: string | null;
  defaultValue?: string;
  min?: string;
  max?: string;
  locale?: string;
  name?: string;
  size?: Size;
  disabled?: boolean;
  /** pilih rentang: dua bulan + preset */
  range?: boolean;
  onValueChange?: (value: string | null) => void;
  className?: string;
}

const parseValue = (v?: string | null) => (v ? v.split("/").filter(Boolean).map((d) => datePicker.parse(d)) : []);

export default function DatePicker({ label, value, defaultValue, min, max, locale, name, size = "md", disabled, range, onValueChange, className }: Props) {
  const serialize = (dates: datePicker.DateValue[]) => (range ? (dates.length ? `${dates[0]}/${dates[1] ?? ""}` : null) : (dates[0]?.toString() ?? null));
  const service = useMachine(datePicker.machine, {
    id: useId(),
    selectionMode: range ? "range" : "single",
    numOfMonths: range ? 2 : 1,
    value: value === undefined ? undefined : parseValue(value),
    defaultValue: defaultValue ? parseValue(defaultValue) : undefined,
    min: min ? datePicker.parse(min) : undefined,
    max: max ? datePicker.parse(max) : undefined,
    locale,
    disabled,
    onValueChange: (d) => onValueChange?.(serialize(d.value)),
  });
  const api = datePicker.connect(service, normalizeProps);
  const decade = api.getDecade();
  const next = range ? api.getOffset({ months: 1 }) : null;

  const dayTable = (weeks: datePicker.DateValue[][], visibleRange?: datePicker.Api["visibleRange"]) => (
    <table {...api.getTableProps({ view: "day" })} className="w-full border-collapse">
      <thead {...api.getTableHeadProps({ view: "day" })}>
        <tr {...api.getTableRowProps({ view: "day" })}>
          {api.weekDays.map((day, i) => (
            <th key={i} {...api.getTableHeaderProps({ view: "day" })} className="h-8 w-8 text-xs font-normal text-muted-foreground">
              {day.short}
            </th>
          ))}
        </tr>
      </thead>
      <tbody {...api.getTableBodyProps({ view: "day" })}>
        {weeks.map((week, i) => (
          <tr key={i} {...api.getTableRowProps({ view: "day" })}>
            {week.map((day, j) => (
              <td key={j} {...api.getDayTableCellProps({ value: day, visibleRange })} className="p-px text-center">
                <div
                  {...api.getDayTableCellTriggerProps({ value: day, visibleRange })}
                  className={cn(
                    CELL,
                    "mx-auto size-8 data-today:font-semibold data-today:not-data-selected:text-primary data-outside-range:text-muted-foreground data-in-range:not-data-selected:bg-primary/12 data-in-hover-range:not-data-selected:bg-primary/8",
                  )}
                >
                  {day.day}
                </div>
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );

  const viewControl = (view: "day" | "month" | "year", text: ReactNode) => (
    <div {...api.getViewControlProps({ view })} className="flex items-center justify-between gap-1">
      <button {...api.getPrevTriggerProps({ view })} className={ICON_BUTTON}>
        <ChevronLeft />
      </button>
      <button {...api.getViewTriggerProps({ view })} className="h-8 cursor-pointer rounded-item px-2.5 font-medium outline-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring">
        {text}
      </button>
      <button {...api.getNextTriggerProps({ view })} className={ICON_BUTTON}>
        <ChevronRight />
      </button>
    </div>
  );

  return (
    <div {...api.getRootProps()} data-midone="date-picker" className={cn("flex w-full flex-col gap-2", className)}>
      {label && (
        <label {...api.getLabelProps()} className="font-medium">
          {label}
        </label>
      )}
      <div {...api.getControlProps()} className="relative">
        {range ? (
          <div
            data-disabled={disabled ? "" : undefined}
            className={cn(
              "flex w-full min-w-0 items-center gap-1.5 rounded-control border border-input bg-card ps-3 pe-10 shadow-control transition-shadow focus-within:ring-3 focus-within:ring-ring data-disabled:cursor-not-allowed data-disabled:opacity-50",
              CONTROL_SIZE[size],
            )}
          >
            <input {...api.getInputProps({ index: 0 })} className="w-full min-w-0 bg-transparent outline-none placeholder:text-muted-foreground" />
            <span className="shrink-0 text-muted-foreground">–</span>
            <input {...api.getInputProps({ index: 1 })} className="w-full min-w-0 bg-transparent outline-none placeholder:text-muted-foreground" />
          </div>
        ) : (
          <input {...api.getInputProps()} className={cn(CONTROL, "px-3 pe-10", CONTROL_SIZE[size])} />
        )}
        <button
          {...api.getTriggerProps()}
          className="absolute inset-y-0 end-1.5 my-auto flex size-7 cursor-pointer items-center justify-center rounded-item text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring [&>svg]:size-4"
        >
          <Calendar />
        </button>
      </div>
      <div {...api.getPositionerProps()} className="z-50">
        <div {...api.getContentProps()} className={cn("p-3", FLOATING, range && "flex items-start gap-3")}>
          {range && (
            <div className="flex w-32 shrink-0 flex-col gap-0.5 border-e border-border pe-3">
              {PRESETS.map((p) => (
                <button
                  key={p.value}
                  {...api.getPresetTriggerProps({ value: p.value })}
                  className="cursor-pointer rounded-item px-2.5 py-1.5 text-start outline-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring"
                >
                  {p.label}
                </button>
              ))}
            </div>
          )}
          <Fragment>
            <div {...api.getViewProps({ view: "day" })} className="flex flex-col gap-2">
              {viewControl("day", range ? api.visibleRangeText.formatted : api.visibleRangeText.start)}
              {range && next ? (
                <div className="flex items-start gap-5">
                  {dayTable(api.weeks)}
                  {dayTable(next.weeks, next.visibleRange)}
                </div>
              ) : (
                dayTable(api.weeks)
              )}
            </div>
            <div {...api.getViewProps({ view: "month" })} className="flex flex-col gap-2">
              {viewControl("month", api.visibleRange.start.year)}
              <table {...api.getTableProps({ view: "month", columns: 4 })} className="w-full border-collapse">
                <tbody {...api.getTableBodyProps({ view: "month" })}>
                  {api.getMonthsGrid({ columns: 4, format: "short" }).map((months, i) => (
                    <tr key={i} {...api.getTableRowProps({ view: "month" })}>
                      {months.map((month, j) => (
                        <td key={j} {...api.getMonthTableCellProps({ ...month, columns: 4 })} className="p-px text-center">
                          <div {...api.getMonthTableCellTriggerProps({ ...month, columns: 4 })} className={cn(CELL, "h-10 w-16")}>
                            {month.label}
                          </div>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div {...api.getViewProps({ view: "year" })} className="flex flex-col gap-2">
              {viewControl("year", `${decade.start} - ${decade.end}`)}
              <table {...api.getTableProps({ view: "year", columns: 4 })} className="w-full border-collapse">
                <tbody {...api.getTableBodyProps({ view: "year" })}>
                  {api.getYearsGrid({ columns: 4 }).map((years, i) => (
                    <tr key={i} {...api.getTableRowProps({ view: "year" })}>
                      {years.map((year, j) => (
                        <td key={j} {...api.getYearTableCellProps({ ...year, columns: 4 })} className="p-px text-center">
                          <div {...api.getYearTableCellTriggerProps({ ...year, columns: 4 })} className={cn(CELL, "h-10 w-16")}>
                            {year.label}
                          </div>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Fragment>
        </div>
      </div>
      {name && <input type="hidden" name={name} value={serialize(api.value) ?? ""} />}
    </div>
  );
}
