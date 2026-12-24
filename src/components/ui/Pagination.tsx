import { useId } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import * as pagination from "@zag-js/pagination";
import { normalizeProps, useMachine } from "@zag-js/react";
import { cn } from "@helpers/cn";

interface Props {
  count: number;
  pageSize?: number;
  page?: number;
  defaultPage?: number;
  siblingCount?: number;
  onPageChange?: (page: number) => void;
  className?: string;
}

const BASE = "inline-flex h-9 min-w-9 cursor-pointer items-center justify-center rounded-control px-3 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring hover:bg-accent";
const ITEM = `${BASE} data-selected:border data-selected:border-border data-selected:bg-card data-selected:font-medium data-selected:shadow-control`;
const STEP = `${BASE} gap-1 data-disabled:cursor-not-allowed data-disabled:opacity-50 data-disabled:hover:bg-transparent [&>svg]:size-4`;

export default function Pagination({ count, pageSize = 10, page, defaultPage = 1, siblingCount = 1, onPageChange, className }: Props) {
  const service = useMachine(pagination.machine, { id: useId(), count, pageSize, page, defaultPage, siblingCount, onPageChange: (d) => onPageChange?.(d.page) });
  const api = pagination.connect(service, normalizeProps);

  return (
    <nav {...api.getRootProps()} data-midone="pagination" className={cn("flex flex-wrap items-center gap-1", className)}>
      <button {...api.getPrevTriggerProps()} className={STEP}>
        <ChevronLeft />
      </button>
      {api.pages.map((item, i) =>
        item.type === "page" ? (
          <button key={i} {...api.getItemProps(item)} className={ITEM}>
            {item.value}
          </button>
        ) : (
          <span key={i} {...api.getEllipsisProps({ index: i })} className="inline-flex h-9 min-w-9 items-center justify-center text-sm text-muted-foreground">
            …
          </span>
        ),
      )}
      <button {...api.getNextTriggerProps()} className={STEP}>
        <ChevronRight />
      </button>
    </nav>
  );
}
