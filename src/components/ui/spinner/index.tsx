import AuthArt from "@modules/auth/AuthArt";
import { cn } from "@helpers/cn";

interface Props {
  /** memenuhi layar (fallback Suspense tingkat aplikasi) */
  fullscreen?: boolean;
  className?: string;
}

/** Loader memakai ilustrasi animasi yang sama dengan halaman login */
export default function Spinner({ fullscreen, className }: Props) {
  return (
    <div role="status" aria-label="Loading" className={cn("flex w-full flex-col items-center justify-center gap-5", fullscreen ? "h-screen bg-background" : "min-h-[60vh]", className)}>
      <AuthArt className={fullscreen ? "w-[22rem] max-w-[85vw]" : "w-72 max-w-[85%]"} />
      <div className="flex flex-col items-center gap-2">
        <div className="h-1 w-40 overflow-hidden rounded-full bg-primary/15">
          <span className="loader-bar block h-full w-1/3 rounded-full bg-primary" />
        </div>
        <span className="text-xs text-muted-foreground">Loading...</span>
      </div>
    </div>
  );
}
