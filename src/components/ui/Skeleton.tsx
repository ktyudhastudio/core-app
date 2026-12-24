import { cn } from "@helpers/cn";

/** Blok placeholder dengan kilau bergerak */
export default function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cn("skeleton rounded-item", className)} />;
}
