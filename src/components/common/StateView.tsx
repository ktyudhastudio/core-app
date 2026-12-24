import { useSWRConfig } from "swr";
import { RefreshCw } from "lucide-react";
import Button from "@components/ui/Button";
import { cn } from "@helpers/cn";

type Kind = "empty" | "error";

/** Ilustrasi garis untuk status kosong (kotak terbuka + kaca pembesar) dan galat (awan + tanda seru) */
function Art({ kind }: { kind: Kind }) {
  return (
    <svg viewBox="0 0 160 120" fill="none" aria-hidden className="state-float h-28 w-auto text-primary">
      <ellipse cx="80" cy="106" rx="46" ry="6" className="fill-muted" />
      {kind === "empty" ? (
        <>
          <path d="M42 52 80 40l38 12v36L80 100 42 88Z" className="fill-card stroke-current" strokeWidth="2" strokeLinejoin="round" />
          <path d="M42 52 80 64l38-12M80 64v36" className="stroke-current" strokeWidth="2" strokeLinejoin="round" opacity=".5" />
          <path d="m42 52-10-14 28-8 20 10M118 52l10-14-28-8" className="stroke-current" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
          <circle cx="116" cy="82" r="14" className="fill-background stroke-current" strokeWidth="2.5" />
          <path d="m126 92 10 10" className="stroke-current" strokeWidth="3" strokeLinecap="round" />
          <path d="M110 82h12" className="stroke-current" strokeWidth="2.5" strokeLinecap="round" opacity=".6" />
        </>
      ) : (
        <>
          <path d="M52 86a20 20 0 0 1-2-39.9A28 28 0 0 1 104 42a22 22 0 0 1 4 44Z" className="fill-card stroke-current" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M80 54v18" className="stroke-danger" strokeWidth="4" strokeLinecap="round" />
          <circle cx="80" cy="80" r="2.6" className="fill-danger" />
        </>
      )}
    </svg>
  );
}

interface Props {
  kind?: Kind;
  title?: string;
  text?: string;
  /** tombol coba lagi (menyegarkan semua data) */
  retry?: boolean;
  className?: string;
}

/** Status kosong / galat yang seragam untuk daftar dan tabel */
export default function StateView({ kind = "empty", title, text, retry = kind === "error", className }: Props) {
  const { mutate } = useSWRConfig();

  return (
    <div role={kind === "error" ? "alert" : "status"} className={cn("flex flex-col items-center gap-1 px-6 py-10 text-center", className)}>
      <Art kind={kind} />
      <p className="mt-2 font-medium text-foreground">{title ?? (kind === "error" ? "Something went wrong" : "Nothing here yet")}</p>
      {text && <p className="max-w-sm text-sm text-muted-foreground">{text}</p>}
      {retry && (
        <Button size="sm" look="outline" variant="ghost" className="mt-3" onClick={() => void mutate(() => true)}>
          <RefreshCw />
          Try again
        </Button>
      )}
    </div>
  );
}
