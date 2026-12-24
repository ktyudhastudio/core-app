import useMenu from "@hooks/useMenu";
import { Link, useLocation } from "react-router-dom";
import { ChevronDown, LayoutDashboard, type LucideIcon } from "lucide-react";
import Popover from "@components/ui/Popover";
import { SECTION_ICONS, type MenuItem } from "@constants/menu";
import { useTheme } from "@context/ThemeContext";
import { cn } from "@helpers/cn";

interface Column {
  title?: string;
  icon?: LucideIcon;
  items: MenuItem[];
}

interface Group {
  label: string;
  icon: LucideIcon;
  columns: Column[];
  active: boolean;
}

/** Bagian menu menjadi tombol; tiap grup anak menjadi kolom di popover */
export default function TopMenu() {
  const { pathname } = useLocation();
  const { skin } = useTheme();
  const isActive = (item: MenuItem): boolean => item.to === pathname || (item.children ?? []).some(isActive);
  const menu = useMenu();
  const groups: Group[] = [];
  for (const entry of menu) {
    if (typeof entry === "string") {
      groups.push({ label: entry, icon: SECTION_ICONS[entry] ?? LayoutDashboard, columns: [], active: false });
      continue;
    }
    const group = groups[groups.length - 1];
    if (entry.children) group.columns.push({ title: entry.title, icon: entry.icon, items: entry.children });
    else {
      let loose = group.columns.find((c) => !c.title);
      if (!loose) group.columns.push((loose = { items: [] }));
      loose.items.push(entry);
    }
    if (isActive(entry)) group.active = true;
  }

  return (
    <nav aria-label="Main" className={cn("relative z-10 hidden min-w-0 gap-1 lg:flex", skin === "rubick" ? "-mb-px items-end" : "items-center")}>
      {groups.map((group) => {
        const Icon = group.icon;

        return (
          <Popover
            key={group.label}
            placement="bottom-start"
            className="w-auto p-2"
            trigger={(props) => (
              <button
                {...props}
                type="button"
                aria-current={group.active ? "page" : undefined}
                aria-label={group.label}
                title={group.label}
                className={cn(
                  "group flex h-12 cursor-pointer items-center gap-2.5 px-4 text-sm whitespace-nowrap outline-none focus-visible:ring-3 focus-visible:ring-frame-foreground/30",
                  skin === "enigma" ? "2xl:px-5" : "min-[1440px]:px-5",
                  group.active
                    ? skin === "rubick"
                      ? "top-menu-tab min-[1440px]:px-6 font-medium text-primary dark:text-foreground"
                      : skin === "enigma"
                        ? "h-10 rounded-full border border-frame-foreground/15 bg-frame-foreground/12 font-medium text-frame-foreground shadow-[0_1px_0_0_color-mix(in_oklab,var(--color-frame-foreground)_8%,transparent)_inset] 2xl:px-6 dark:border-border dark:bg-foreground/8"
                        : "h-10 rounded-full border border-frame-foreground/15 bg-frame-foreground/12 font-medium text-frame-foreground shadow-[0_1px_0_0_color-mix(in_oklab,var(--color-frame-foreground)_8%,transparent)_inset] min-[1440px]:px-6 dark:border-border dark:bg-background"
                    : "rounded-t-[1.25rem] text-frame-foreground/80 hover:text-frame-foreground",
                )}
              >
                <Icon className="size-[1.1rem] shrink-0 stroke-[1.5]" />
                <span className={cn("hidden", skin === "enigma" ? "2xl:inline" : "min-[1440px]:inline")}>{group.label}</span>
                <ChevronDown
                  className={cn(
                    "hidden size-4 shrink-0 stroke-[1.2] opacity-70 transition-transform duration-200 group-data-[state=open]:rotate-180",
                    skin === "enigma" ? "2xl:block" : "min-[1440px]:block",
                  )}
                />
              </button>
            )}
          >
            {(close) => (
              <div className="flex gap-1">
                {group.columns.map((column, i) => (
                  <section key={i} className="flex min-w-48 flex-col gap-0.5">
                    {(column.title || group.columns.some((c) => c.title)) && (
                      <p className="px-2.5 pt-1.5 pb-1 text-xs text-muted-foreground" aria-hidden={!column.title || undefined}>
                        {column.title ?? "\u00a0"}
                      </p>
                    )}
                    {column.items.map((item) => {
                      const ItemIcon = item.icon;

                      return (
                        <Link
                          key={item.to}
                          to={item.to!}
                          onClick={close}
                          className={cn(
                            "flex items-center gap-2.5 rounded-item px-2.5 py-2 text-sm whitespace-nowrap outline-none hover:bg-accent focus-visible:bg-accent",
                            item.to === pathname ? "bg-accent font-medium text-foreground" : "text-muted-foreground hover:text-foreground",
                          )}
                        >
                          <ItemIcon className="size-4 shrink-0 stroke-[1.5]" />
                          {item.title}
                          {!!item.badge && <span className="ms-auto rounded-full bg-muted px-1.5 text-xs text-muted-foreground">{item.badge}</span>}
                        </Link>
                      );
                    })}
                  </section>
                ))}
              </div>
            )}
          </Popover>
        );
      })}
    </nav>
  );
}
