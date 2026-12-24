import { Fragment, useId, type MouseEvent } from "react";
import { ChevronRight, Ellipsis } from "lucide-react";
import * as menu from "@zag-js/menu";
import { normalizeProps, useMachine } from "@zag-js/react";
import { cn } from "@helpers/cn";
import { FLOATING, LIST_ITEM } from "./tones";

export interface Crumb {
  label: string;
  href?: string;
}

interface Props {
  items: Crumb[];
  /** jumlah langkah terlihat; sisanya diringkas ke menu "…" */
  max?: number;
  navigate?: (href: string) => void;
  className?: string;
}

const LINK = "rounded-item transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring hover:text-foreground";

export default function Breadcrumb({ items, max, navigate, className }: Props) {
  const collapse = max !== undefined && max >= 2 && items.length > max;
  const hidden = collapse ? items.slice(1, items.length - (max - 1)) : [];
  const shown: Array<Crumb | null> = collapse ? [items[0], null, ...items.slice(items.length - (max - 1))] : items;
  const service = useMachine(menu.machine, { id: useId(), ...(navigate && { navigate: (d: { node: HTMLElement }) => navigate(d.node.getAttribute("href")!) }) });
  const api = menu.connect(service, normalizeProps);

  const follow = (e: MouseEvent, href?: string) => {
    if (!navigate || !href || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    navigate(href);
  };

  return (
    <nav data-midone="breadcrumb" aria-label="Breadcrumb">
      <ol className={cn("flex flex-wrap items-center gap-1.5 text-muted-foreground", className)}>
        {shown.map((item, i) => (
          <Fragment key={i}>
            {i > 0 && (
              <li role="presentation" aria-hidden="true" className="flex [&>svg]:size-3.5">
                <ChevronRight />
              </li>
            )}
            <li className="inline-flex items-center">
              {item === null ? (
                <>
                  <button
                    {...api.getTriggerProps()}
                    aria-label="Show the hidden steps"
                    className="flex h-6 cursor-pointer items-center rounded-item px-1 transition-colors outline-none hover:bg-accent hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring data-[state=open]:bg-accent data-[state=open]:text-foreground [&>svg]:size-4"
                  >
                    <Ellipsis />
                  </button>
                  <div {...api.getPositionerProps()} className="z-50">
                    <div {...api.getContentProps()} className={cn("min-w-40 p-1.5", FLOATING)}>
                      {hidden.map((h, j) => (
                        <a key={j} {...api.getItemProps({ value: h.href ?? String(j) })} href={h.href} onClick={(e) => follow(e, h.href)} className={LIST_ITEM}>
                          {h.label}
                        </a>
                      ))}
                    </div>
                  </div>
                </>
              ) : i === shown.length - 1 || !item.href ? (
                <span aria-current={i === shown.length - 1 ? "page" : undefined} className={i === shown.length - 1 ? "font-medium text-foreground" : undefined}>
                  {item.label}
                </span>
              ) : (
                <a href={item.href} onClick={(e) => follow(e, item.href)} className={LINK}>
                  {item.label}
                </a>
              )}
            </li>
          </Fragment>
        ))}
      </ol>
    </nav>
  );
}
