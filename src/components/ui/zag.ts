import type { ComponentProps } from "react";
import type * as popover from "@zag-js/popover";

/** Props pemicu dari Zag; sebarkan ke tombol/elemen pemicu */
export type TriggerProps = ComponentProps<"button">;

export type Placement = NonNullable<NonNullable<popover.Props["positioning"]>["placement"]>;

/** Isi bisa node biasa atau fungsi yang menerima `close` */
export type Content = React.ReactNode | ((close: () => void) => React.ReactNode);

export const renderContent = (content: Content, close: () => void) => (typeof content === "function" ? content(close) : content);
