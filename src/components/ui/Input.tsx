import type { ComponentProps } from "react";
import { cn } from "@helpers/cn";
import { CONTROL, CONTROL_SIZE, type Size } from "./tones";

const FILE =
  "file:me-3 file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground";

interface InputProps extends Omit<ComponentProps<"input">, "size"> {
  size?: Size;
}

export default function Input({ size = "md", className, type = "text", ...props }: InputProps) {
  return <input type={type} data-midone="input" className={cn(CONTROL, FILE, "px-3", CONTROL_SIZE[size], className)} {...props} />;
}

const TEXTAREA_SIZE = { sm: "min-h-12 text-xs", md: "min-h-16 text-sm" };

interface TextareaProps extends ComponentProps<"textarea"> {
  size?: keyof typeof TEXTAREA_SIZE;
}

export function Textarea({ size = "md", className, ...props }: TextareaProps) {
  return <textarea data-midone="textarea" className={cn(CONTROL, "field-sizing-content px-3 py-2", TEXTAREA_SIZE[size], className)} {...props} />;
}
