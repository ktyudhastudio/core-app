import { useId, useState, type ReactNode } from "react";
import { Check } from "lucide-react";
import * as menu from "@zag-js/menu";
import { normalizeProps, useMachine } from "@zag-js/react";
import { cn } from "@helpers/cn";
import { FLOATING, LIST_ITEM } from "./tones";
import type { Placement, TriggerProps } from "./zag";

export type MenuEntry =
  | { type: "separator" }
  | { type: "checkbox"; value: string; label: ReactNode; disabled?: boolean }
  | { type?: "item"; value: string; label: ReactNode; icon?: ReactNode; shortcut?: string; disabled?: boolean };

interface Props {
  items: MenuEntry[];
  trigger: (props: TriggerProps) => ReactNode;
  onSelect?: (value: string) => void;
  /** blok di atas item (mis. identitas akun) */
  header?: ReactNode;
  /** nilai item checkbox yang tercentang (controlled) */
  checked?: string[];
  defaultChecked?: string[];
  onCheckedChange?: (checked: string[]) => void;
  placement?: Placement;
  className?: string;
}

export const MENU_ICON = "flex size-4 shrink-0 items-center justify-center text-muted-foreground [&>svg]:size-4";
const CHECK =
  "flex size-4 shrink-0 items-center justify-center rounded-[5px] border border-input bg-card text-primary-foreground in-data-[state=checked]:border-primary in-data-[state=checked]:bg-primary [&_svg]:size-3";

/** Dropdown menu (item, checkbox, pemisah) */
export default function Menu({ items, trigger, onSelect, header, checked, defaultChecked = [], onCheckedChange, placement = "bottom-start", className }: Props) {
  const [own, setOwn] = useState(defaultChecked);
  const current = checked ?? own;
  const toggle = (value: string, on: boolean) => {
    const next = on ? [...current, value] : current.filter((v) => v !== value);
    setOwn(next);
    onCheckedChange?.(next);
  };
  const service = useMachine(menu.machine, { id: useId(), positioning: { placement }, onSelect: (d) => onSelect?.(d.value) });
  const api = menu.connect(service, normalizeProps);

  return (
    <>
      {trigger(api.getTriggerProps())}
      <div {...api.getPositionerProps()} className="z-50">
        <div {...api.getContentProps()} data-midone="menu" className={cn("min-w-48 p-1.5", FLOATING, className)}>
          {header && <div className="mb-1.5 border-b border-border px-2.5 pt-1.5 pb-2.5">{header}</div>}
          {items.map((item, i) => {
            if (item.type === "separator") return <hr key={i} {...api.getSeparatorProps()} className="my-1.5 border-border" />;
            if (item.type === "checkbox") {
              const option = {
                type: "checkbox" as const,
                value: item.value,
                disabled: item.disabled,
                closeOnSelect: false,
                checked: current.includes(item.value),
                onCheckedChange: (on: boolean) => toggle(item.value, on),
              };

              return (
                <div key={item.value} {...api.getOptionItemProps(option)} className={LIST_ITEM}>
                  <span className={CHECK}>
                    <span {...api.getItemIndicatorProps(option)}>
                      <Check strokeWidth={3} />
                    </span>
                  </span>
                  {item.label}
                </div>
              );
            }

            return (
              <div key={item.value} {...api.getItemProps({ value: item.value, disabled: item.disabled })} className={LIST_ITEM}>
                {item.icon && <span className={MENU_ICON}>{item.icon}</span>}
                {item.label}
                {item.shortcut && <span className="ms-auto ps-4 text-xs text-muted-foreground">{item.shortcut}</span>}
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}
