import { cn } from "@helpers/cn";
import { ART, ART_TINT, type ArtName } from "./art";

const SIZE = { sm: "size-10", md: "size-16", lg: "size-24", xl: "size-40" };

interface Props {
  name: ArtName;
  size?: keyof typeof SIZE;
  label?: string;
  className?: string;
}

/** Ilustrasi menu (burger, latte, ...) dari Midone */
export default function Illustration({ name, size = "md", label, className }: Props) {
  return (
    <div
      data-midone="illustration"
      role="img"
      aria-label={label ?? name}
      className={cn(
        "relative inline-flex aspect-square shrink-0 items-center justify-center overflow-hidden rounded-control ring-1 ring-border ring-offset-2 ring-offset-card",
        SIZE[size],
        ART_TINT[name],
        className,
      )}
    >
      <svg
        viewBox="0 0 64 64"
        fill="none"
        strokeWidth="1"
        strokeLinejoin="round"
        strokeLinecap="round"
        aria-hidden="true"
        className="size-full [&_*]:[vector-effect:non-scaling-stroke]"
        // markup statis milik aplikasi (art.ts), bukan masukan pengguna
        dangerouslySetInnerHTML={{ __html: ART[name] }}
      />
    </div>
  );
}

export { ART_NAMES } from "./names";
export type { ArtName };
