import type { ComponentProps } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@helpers/cn";
import { CONTROL, CONTROL_SIZE, type Size } from "./tones";

interface Props extends Omit<ComponentProps<"select">, "size"> {
  size?: Size;
}

/** <select> bawaan browser dengan gaya kontrol */
export default function NativeSelect({ size = "md", className, ...props }: Props) {
  return (
    <span data-midone="native-select" className={cn("relative flex w-full", className)}>
      <select className={cn(CONTROL, "cursor-pointer appearance-none ps-3 pe-9", CONTROL_SIZE[size])} {...props} />
      <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 end-3 my-auto flex items-center text-muted-foreground [&>svg]:size-4">
        <ChevronDown />
      </span>
    </span>
  );
}
