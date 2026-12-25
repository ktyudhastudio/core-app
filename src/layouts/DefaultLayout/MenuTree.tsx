import useMenu from "@hooks/useMenu";
import { useLayoutEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import { MENU, isSection, type MenuItem } from "@constants/menu";
import { useTheme } from "@context/ThemeContext";
import { cn } from "@helpers/cn";

interface TreeProps {
  /** sidebar yang bisa diciutkan menjadi ikon */
  compact?: boolean;
  /** di dalam sheet menu mobile */
  sheet?: boolean;
  onNavigate?: () => void;
}

const isActive = (item: MenuItem, pathname: string): boolean => item.to === pathname || (item.children ?? []).some((c) => isActive(c, pathname));

/** Grup yang memuat halaman aktif, ditambahkan ke yang sudah terbuka */
function withActiveOpen(open: Set<string>, pathname: string) {
  const next = new Set(open);
  const walk = (items: MenuItem[], prefix: string): boolean =>
    items.some((item, i) => {
      const id = `${prefix}-${i}`;
      const hit = item.to === pathname || (item.children ? walk(item.children, id) : false);
      if (hit && item.children) next.add(id);
      return hit;
    });
  MENU.forEach((entry, i) => !isSection(entry) && walk([entry], `m${i}`));

  return next;
}

/** Menu samping bertingkat (accordion) */
export default function MenuTree({ compact, sheet, onNavigate }: TreeProps) {
  const menu = useMenu();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(() => withActiveOpen(new Set(), pathname));
  const [seen, setSeen] = useState(pathname);
  if (seen !== pathname) {
    setSeen(pathname);
    setOpen((prev) => withActiveOpen(prev, pathname));
  }
  const toggle = (id: string) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <ul className="flex flex-col pb-3">
      {menu.map((entry, i) =>
        isSection(entry) ? (
          <li
            key={i}
            className={cn(
              "mb-2.5 text-xs whitespace-nowrap text-frame-foreground/50 uppercase",
              sheet ? "ms-4 mt-5 first:mt-1" : cn("mt-6 ms-5", compact && "max-xl:ms-2 xl:group-data-collapsed/aside:ms-2"),
            )}
          >
            <span className={cn(compact && "max-xl:hidden xl:group-data-collapsed/aside:hidden xl:animate-in xl:fade-in-0")}>{entry}</span>
            {compact && <span className="hidden text-center max-xl:block xl:group-data-collapsed/aside:block">...</span>}
          </li>
        ) : (
          <Entry key={i} entry={entry} depth={0} id={`m${i}-0`} open={open} compact={compact} sheet={sheet} onToggle={toggle} onNavigate={onNavigate} />
        ),
      )}
    </ul>
  );
}

interface EntryProps extends TreeProps {
  entry: MenuItem;
  depth: number;
  id: string;
  open: Set<string>;
  onToggle: (id: string) => void;
}

function Entry({ entry, depth, id, open, compact, sheet, onToggle, onNavigate }: EntryProps) {
  const { pathname } = useLocation();
  const { skin } = useTheme();
  const active = isActive(entry, pathname);
  const expanded = open.has(id);
  const top = depth === 0;
  const tab = top && active && !sheet && skin === "rubick";
  const pill = top && active && !sheet && skin !== "rubick";
  const hideWhenCollapsed = (c: string) => (compact ? `${c} max-xl:hidden xl:group-data-collapsed/aside:hidden xl:animate-in xl:fade-in-0 xl:slide-in-from-left-1` : c);
  const className = cn(
    "group relative flex cursor-pointer h-10 items-center text-start data-top:h-11 text-frame-foreground/80 outline-none transition-colors focus-visible:ring-3 focus-visible:ring-frame-foreground/30 data-top:mb-1 data-top:rounded-full not-data-active:data-top:hover:bg-frame-foreground/8 data-active:font-medium data-active:text-frame-foreground",
    sheet && top
      ? cn("w-full px-4", active && "mb-1 bg-frame-foreground/15 dark:bg-muted font-medium text-frame-foreground [&>svg]:opacity-100")
      : tab
        ? "side-menu-tab w-[calc(100%+1rem)] ps-6 pe-5 data-top:data-active:mb-3 data-top:data-active:text-primary dark:data-top:data-active:text-foreground"
        : pill && skin === "enigma"
          ? "data-top:data-active:mb-3 ms-2 w-[calc(100%-0.5rem)] border border-border bg-card px-[15px] shadow-control data-top:data-active:text-primary dark:bg-background dark:data-top:data-active:text-foreground"
          : pill
            ? "data-top:data-active:mb-3 ms-2 w-[calc(100%-0.5rem)] border border-frame-foreground/15 bg-frame-foreground/12 px-[15px] shadow-[0_1px_0_0_color-mix(in_oklab,var(--color-frame-foreground)_8%,transparent)_inset] dark:border-border dark:bg-background"
            : top
              ? "ms-2 w-[calc(100%-0.5rem)] px-4"
              : "w-full ps-4 pe-6",
  );
  const data = { "data-active": (active && !(sheet && top)) || undefined, "data-top": top || undefined };
  const Icon = entry.icon;
  const content = (
    <>
      {tab && <span aria-hidden="true" className="side-menu-tab__layer" />}
      {tab && <TabOutline />}
      <Icon
        className={cn(
          "size-[1.15rem] shrink-0 stroke-[1.5] opacity-80 transition-[margin] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] group-data-active:opacity-100",
          compact && (top ? "max-xl:ms-[10px] xl:group-data-collapsed/aside:ms-[10px]" : "max-xl:ms-[9px] xl:group-data-collapsed/aside:ms-[9px]"),
        )}
      />
      <span className={hideWhenCollapsed("ms-3 block truncate whitespace-nowrap")}>{entry.title}</span>
      {!!entry.badge && (
        <span
          className={hideWhenCollapsed(
            "ms-3.5 flex h-[1.2rem] min-w-[1.15rem] items-center justify-center rounded-lg border px-2 text-xs font-medium " +
              (tab || (pill && skin === "enigma")
                ? "border-primary/15 bg-primary/15 text-primary/80 dark:border-foreground/15 dark:bg-foreground/15 dark:text-foreground/80"
                : "border-frame-foreground/15 bg-frame-foreground/15 text-frame-foreground/80 dark:border-border dark:bg-muted"),
          )}
        >
          {entry.badge}
        </span>
      )}
      {entry.children && (
        <ChevronDown
          className={hideWhenCollapsed("ms-auto size-4 shrink-0 stroke-[1.2] transition-transform duration-300 " + (tab ? " me-4 text-foreground/80" : ""))}
          style={expanded ? { transform: "rotate(180deg)" } : undefined}
        />
      )}
    </>
  );

  return (
    <li>
      {entry.children ? (
        <button type="button" {...data} className={className} onClick={() => onToggle(id)}>
          {content}
        </button>
      ) : (
        <Link to={entry.to!} {...data} className={className} onClick={() => onNavigate?.()}>
          {content}
        </Link>
      )}
      {entry.children && (
        <div
          className={cn(
            "grid transition-[grid-template-rows] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none",
            expanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
          )}
          inert={!expanded}
        >
          <div className="min-h-0 overflow-hidden">
            <ul
              className={cn(
                "mb-2 rounded-2xl border py-1 dark:border-border dark:bg-background transition-[opacity,translate] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none",
                skin === "enigma" ? "border-border bg-card shadow-control" : "border-frame-foreground/13 bg-frame-foreground/10",
                depth > 0 ? "-mx-px" : "ms-2",
                expanded ? "translate-y-0 opacity-100" : "-translate-y-1.5 opacity-0",
              )}
            >
              {entry.children.map((child, i) => (
                <Entry
                  key={child.title + i}
                  entry={child}
                  depth={depth + 1}
                  id={`${id}-${i}`}
                  open={open}
                  compact={compact}
                  sheet={sheet}
                  onToggle={onToggle}
                  onNavigate={onNavigate}
                />
              ))}
            </ul>
          </div>
        </div>
      )}
    </li>
  );
}

/** Garis tepi tab aktif Rubick (tampil di mode gelap) */
function TabOutline() {
  const ref = useRef<SVGSVGElement>(null);
  const [box, setBox] = useState({ w: 0, h: 0, r: 0, d: 0 });

  useLayoutEffect(() => {
    const parent = ref.current?.parentElement;
    if (!parent) return;
    const measure = () => {
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
      setBox({ w: parent.offsetWidth, h: parent.offsetHeight, r: 2 * parseFloat(getComputedStyle(parent).fontSize), d: 0.5 * rem });
    };
    const observer = new ResizeObserver(measure);
    observer.observe(parent);
    measure();

    return () => observer.disconnect();
  }, []);

  const { w, h, r, d } = box;
  let path = "";
  if (w) {
    const x = w - 0.5;
    const inner = w - 1 - r;
    const mid = h / 2;
    const arc = mid - 0.5;
    const big = r + 0.5;
    const cy = mid + d / 2;
    const off = Math.sqrt(arc * arc - (d * d) / 2) / Math.SQRT2;
    const px = cy - off;
    const py = cy + off;
    path = [
      `M${x},${-r} A${big},${big} 0 0 1 ${inner},0.5 L${mid},0.5`,
      `A${arc},${arc} 0 0 0 ${px},${py} A${arc},${arc} 0 0 0 ${mid + d},${h + d - 0.5}`,
      `L${inner},${h + d - 0.5} A${big},${big} 0 0 1 ${x},${h + d + r}`,
      `M${px},${py} A${arc},${arc} 0 0 0 ${mid},${h - 0.5} L${inner},${h - 0.5} A${big},${big} 0 0 1 ${x},${h + r} L${x},${h + d + r}`,
    ].join(" ");
  }

  return (
    <svg ref={ref} aria-hidden="true" className="side-menu-tab__line">
      <path d={path} />
    </svg>
  );
}
