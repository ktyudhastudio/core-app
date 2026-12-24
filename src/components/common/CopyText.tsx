import { useState, type ReactNode } from "react";
import { Check, Copy } from "lucide-react";
import { copyText } from "@helpers/clipboard";
import { cn } from "@helpers/cn";

interface Props {
  /** teks yang disalin */
  value: string;
  /** nama yang disebut di toast, mis. "Number" */
  label?: string;
  children?: ReactNode;
  className?: string;
}

/** Teks yang disalin saat diklik; ikon salin muncul saat hover/fokus */
export default function CopyText({ value, label = "Text", children, className }: Props) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    await copyText(value, label);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <button
      type="button"
      title={`Copy ${label.toLowerCase()}`}
      onClick={copy}
      className={cn("group/copy inline-flex cursor-pointer items-center gap-1.5 rounded-item outline-none focus-visible:ring-3 focus-visible:ring-ring", className)}
    >
      {children ?? value}
      {copied ? (
        <Check className="size-3.5 text-success" />
      ) : (
        <Copy className="size-3.5 text-muted-foreground opacity-0 transition-opacity group-hover/copy:opacity-100 group-focus-visible/copy:opacity-100" />
      )}
    </button>
  );
}
