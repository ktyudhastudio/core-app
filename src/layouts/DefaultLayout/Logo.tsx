import { cn } from "@helpers/cn";
import config from "@constants/config";

/** Lambang CORE: huruf C dari segi enam terbuka, berinti segi enam dengan satu simpul orbit */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="4 0 56 64" aria-hidden="true" className={className}>
      <path d="M54.5 19 32 6 9.5 19v26L32 58l22.5-13" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M32 21l9.5 5.5v11L32 43l-9.5-5.5v-11z" fill="currentColor" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
      <path d="M41.5 32h9" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" opacity="0.7" />
      <circle cx="56" cy="32" r="4" fill="currentColor" />
    </svg>
  );
}

export function BrandLabel({ className }: { className?: string }) {
  return <span className={cn("font-medium", className)}>{config.APP_NAME}</span>;
}
