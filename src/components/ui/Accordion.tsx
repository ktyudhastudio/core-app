import { useId, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import * as accordion from "@zag-js/accordion";
import { normalizeProps, useMachine } from "@zag-js/react";
import { cn } from "@helpers/cn";

export interface AccordionItem {
  value: string;
  title: ReactNode;
  content: ReactNode;
  disabled?: boolean;
}

const STYLE = {
  root: { default: "flex flex-col", boxed: "flex flex-col gap-3" },
  item: {
    default: "border-b border-border last:border-b-transparent",
    boxed: "rounded-box border border-border bg-card bg-linear-to-b from-transparent to-accent shadow-box px-4",
  },
};

interface Props {
  items: AccordionItem[];
  variant?: keyof typeof STYLE.root;
  multiple?: boolean;
  collapsible?: boolean;
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  className?: string;
}

export default function Accordion({ items, variant = "default", multiple, collapsible = true, value, defaultValue, onValueChange, className }: Props) {
  const service = useMachine(accordion.machine, { id: useId(), multiple, collapsible, value, defaultValue, onValueChange: (d) => onValueChange?.(d.value) });
  const api = accordion.connect(service, normalizeProps);

  return (
    <div {...api.getRootProps()} data-midone="accordion" className={cn(STYLE.root[variant], className)}>
      {items.map((item) => {
        const props = { value: item.value, disabled: item.disabled };

        return (
          <div key={item.value} {...api.getItemProps(props)} className={STYLE.item[variant]}>
            <button
              {...api.getItemTriggerProps(props)}
              className="flex w-full cursor-pointer items-center gap-2 rounded-item py-4 text-start font-medium outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring data-disabled:cursor-not-allowed data-disabled:opacity-50"
            >
              {item.title}
              <span {...api.getItemIndicatorProps(props)} className="ms-auto flex text-muted-foreground transition data-[state=open]:rotate-180 [&>svg]:size-4">
                <ChevronDown />
              </span>
            </button>
            <div {...api.getItemContentProps(props)} className="pb-4 text-muted-foreground data-[state=open]:animate-in data-[state=open]:fade-in-0">
              {item.content}
            </div>
          </div>
        );
      })}
    </div>
  );
}
