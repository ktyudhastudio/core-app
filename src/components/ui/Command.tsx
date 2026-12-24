import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Search } from "lucide-react";
import * as dialog from "@zag-js/dialog";
import { normalizeProps, useMachine } from "@zag-js/react";
import { cn } from "@helpers/cn";

export interface CommandItem {
  value: string;
  label: string;
  group?: string;
  description?: string;
  hint?: string;
  keywords?: string[];
  image?: string;
  icon?: ReactNode;
  disabled?: boolean;
}

interface Props {
  items: CommandItem[];
  onSelect?: (value: string) => void;
  placeholder?: string;
  title?: string;
  empty?: ReactNode;
  /** huruf pintasan bersama ⌘/Ctrl; kosongkan untuk mematikan */
  shortcut?: string;
  /** tampilkan chip filter per grup */
  filters?: boolean;
  groupIcons?: Record<string, ReactNode>;
  /** batas item per grup sebelum "See all" */
  limit?: number;
  seeAll?: string;
  className?: string;
}

const matches = (item: CommandItem, query: string) => {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return true;
  const haystack = [item.label, item.description ?? "", item.hint ?? "", ...(item.keywords ?? [])].join(" ").toLowerCase();

  return words.every((w) => haystack.includes(w));
};

function groupsOf(items: CommandItem[]) {
  const groups: Array<{ label: string; items: Array<{ item: CommandItem; index: number }> }> = [];
  items.forEach((item, index) => {
    const label = item.group ?? "";
    let group = groups.find((g) => g.label === label);
    if (!group) groups.push((group = { label, items: [] }));
    group.items.push({ item, index });
  });

  return groups;
}

function visibility(items: CommandItem[], query: string, group: string | null, limit: number) {
  const count: Record<string, number> = {};
  const more: Record<string, number> = {};
  const shown = items.map((item) => {
    const g = item.group ?? "";
    if ((group !== null && g !== group) || !matches(item, query)) return false;
    count[g] = (count[g] ?? 0) + 1;
    if (group === null && limit > 0 && count[g] > limit) {
      more[g] = (more[g] ?? 0) + 1;
      return false;
    }
    return true;
  });

  return { shown, more };
}

function step(order: number[], ok: (i: number) => boolean, from: number, dir: 1 | -1) {
  const list = order.filter(ok);
  if (!list.length) return -1;
  const at = list.indexOf(from);
  if (at === -1) return dir === 1 ? list[0] : list[list.length - 1];

  return list[(at + dir + list.length) % list.length];
}

const STYLE = {
  trigger:
    "flex h-9 cursor-pointer items-center gap-2.5 rounded-full border border-border bg-card px-3.5 text-sm text-muted-foreground shadow-control transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring [&>svg]:size-4",
  filter:
    "flex h-8 cursor-pointer items-center gap-2 rounded-full border border-border bg-card px-3.5 text-sm text-muted-foreground shadow-control transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring data-selected:border-primary/30 data-selected:bg-primary/8 data-selected:text-primary [&>svg]:size-4 [&>svg]:shrink-0 [&>svg]:stroke-[1.5]",
  item: "flex cursor-pointer items-center gap-3 rounded-item px-2.5 py-2 outline-none select-none data-highlighted:bg-accent data-disabled:cursor-not-allowed data-disabled:opacity-50",
  media:
    "flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-control border border-border bg-muted text-muted-foreground [&>img]:size-full [&>img]:object-cover [&>svg]:size-4 [&>svg]:stroke-[1.5]",
};

/** Tombol pencarian + dialog command palette (⌘K) */
export default function Command({
  items,
  onSelect,
  placeholder = "Search...",
  title = "Search",
  empty = "Nothing found.",
  shortcut = "k",
  filters = false,
  groupIcons,
  limit = 0,
  seeAll = "See all",
  className,
}: Props) {
  const id = useId();
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState<string | null>(null);
  const [active, setActive] = useState(-1);
  const input = useRef<HTMLInputElement>(null);
  const groups = groupsOf(items);
  const labels = groups.map((g) => g.label).filter(Boolean);
  const order = groups.flatMap((g) => g.items.map((i) => i.index));
  const view = visibility(items, query, group, limit);
  const first = (q: string, g: string | null) => {
    const v = visibility(items, q, g, limit);
    return step(order, (i) => v.shown[i] && !items[i].disabled, -1, 1);
  };
  const selectable = (i: number) => view.shown[i] && !items[i].disabled;
  const optionId = (i: number) => `${id}-option-${i}`;

  const service = useMachine(dialog.machine, {
    id,
    initialFocusEl: () => input.current,
    onOpenChange: ({ open }) => {
      if (!open) return;
      setQuery("");
      setGroup(null);
      setActive(first("", null));
    },
  });
  const api = dialog.connect(service, normalizeProps);

  const search = (q: string) => {
    setQuery(q);
    setActive(first(q, group));
  };
  const pickGroup = (g: string | null) => {
    setGroup(g);
    setActive(first(query, g));
    input.current?.focus();
  };
  const choose = (i: number) => {
    if (i < 0 || items[i].disabled) return;
    onSelect?.(items[i].value);
    api.setOpen(false);
  };

  useEffect(() => {
    document.getElementById(optionId(active))?.scrollIntoView({ block: "nearest" });
  });

  useEffect(() => {
    if (!shortcut) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === shortcut && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        service.send({ type: "OPEN" });
      }
    };
    window.addEventListener("keydown", onKey);

    return () => window.removeEventListener("keydown", onKey);
  }, [shortcut, service]);

  const nothing = !view.shown.some(Boolean);

  return (
    <>
      <button {...api.getTriggerProps()} aria-label={title} className={cn(STYLE.trigger, className)}>
        <Search />
        {shortcut && <span>⌘{shortcut.toUpperCase()}</span>}
      </button>
      {createPortal(
        <div className="contents">
          <div {...api.getBackdropProps()} className="fixed inset-0 z-70 bg-overlay backdrop-blur-xs data-[state=open]:animate-in data-[state=open]:fade-in-0" />
          <div {...api.getPositionerProps()} className="fixed inset-0 z-70 flex items-start justify-center px-4 pt-[10vh]">
            <div
              {...api.getContentProps()}
              data-midone="command"
              className="w-full max-w-2xl overflow-hidden rounded-box border border-border bg-popover text-foreground shadow-popup outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95"
            >
              <h2 {...api.getTitleProps()} className="sr-only">
                {title}
              </h2>
              <div className="flex items-center gap-3 px-5 text-muted-foreground [&>svg]:size-[1.125rem] [&>svg]:shrink-0">
                <Search />
                <input
                  ref={input}
                  type="text"
                  role="combobox"
                  aria-expanded="true"
                  aria-autocomplete="list"
                  aria-controls={`${id}-list`}
                  aria-activedescendant={active >= 0 ? optionId(active) : undefined}
                  autoComplete="off"
                  spellCheck={false}
                  placeholder={placeholder}
                  value={query}
                  onChange={(e) => search(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                      e.preventDefault();
                      setActive(step(order, selectable, active, e.key === "ArrowDown" ? 1 : -1));
                    } else if (e.key === "Enter") {
                      e.preventDefault();
                      choose(active);
                    } else if (e.key === "Backspace" && !query && group !== null) pickGroup(null);
                  }}
                  className="h-14 w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
                />
                <button
                  type="button"
                  aria-label="Close"
                  onClick={() => api.setOpen(false)}
                  className="flex h-6 shrink-0 cursor-pointer items-center rounded-md border border-border px-1.5 text-xs text-muted-foreground shadow-control transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring"
                >
                  esc
                </button>
              </div>
              {filters && labels.length > 0 && (
                <div role="group" aria-label="Search in" className="flex flex-wrap gap-2 border-t border-dashed border-border px-5 py-3.5">
                  {labels.map((label) => (
                    <button
                      key={label}
                      type="button"
                      aria-pressed={group === label}
                      data-selected={group === label ? "" : undefined}
                      className={STYLE.filter}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => pickGroup(group === label ? null : label)}
                    >
                      {groupIcons?.[label]}
                      {label}
                    </button>
                  ))}
                </div>
              )}
              <div role="listbox" id={`${id}-list`} aria-label={title} className="max-h-[min(60vh,34rem)] scroll-py-2 overflow-y-auto border-t border-dashed border-border">
                {groups.map((g) => (
                  <div key={g.label} role="group" hidden={!g.items.some((i) => view.shown[i.index])} className="border-dashed border-border px-3 py-3 [[role=group]:not([hidden])~&]:border-t">
                    {g.label && (
                      <div className="flex items-center justify-between gap-3 px-2.5 pb-2">
                        <span className="text-xs tracking-wider text-muted-foreground uppercase">{g.label}</span>
                        {limit > 0 && (
                          <button
                            type="button"
                            tabIndex={-1}
                            hidden={!view.more[g.label]}
                            className="cursor-pointer text-xs text-muted-foreground outline-none hover:text-foreground focus-visible:underline"
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => pickGroup(g.label)}
                          >
                            {seeAll}
                          </button>
                        )}
                      </div>
                    )}
                    {g.items.map(({ item, index }) => (
                      <div
                        key={index}
                        id={optionId(index)}
                        role="option"
                        aria-selected={index === active}
                        aria-disabled={item.disabled || undefined}
                        data-highlighted={index === active ? "" : undefined}
                        data-disabled={item.disabled ? "" : undefined}
                        hidden={!view.shown[index]}
                        tabIndex={-1}
                        className={STYLE.item}
                        onPointerMove={() => !item.disabled && index !== active && setActive(index)}
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => choose(index)}
                      >
                        {(item.image || item.icon) && <span className={STYLE.media}>{item.image ? <img src={item.image} alt="" /> : item.icon}</span>}
                        <span className="flex min-w-0 flex-1 items-baseline gap-2">
                          <span className="shrink-0 text-sm text-foreground">{item.label}</span>
                          {item.description && <span className="truncate text-sm text-muted-foreground">{item.description}</span>}
                        </span>
                        {item.hint && <span className="ms-auto shrink-0 ps-4 text-xs text-muted-foreground">{item.hint}</span>}
                      </div>
                    ))}
                  </div>
                ))}
                <div hidden={!nothing} className="px-2.5 py-10 text-center text-muted-foreground">
                  {empty}
                </div>
              </div>
            </div>
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}
