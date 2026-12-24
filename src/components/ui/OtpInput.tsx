import { useRef, type ClipboardEvent, type KeyboardEvent } from "react";
import { cn } from "@helpers/cn";
import { CONTROL } from "./tones";

interface Props {
  value: string;
  onChange: (value: string) => void;
  /** dipanggil sekali saat semua kotak terisi (isi, tempel, atau isi otomatis) */
  onComplete?: (value: string) => void;
  length?: number;
  disabled?: boolean;
  invalid?: boolean;
  autoFocus?: boolean;
  label?: string;
  className?: string;
}

/** Kotak kode sekali pakai: angka saja, bisa ditempel, mendukung isi otomatis dari keyboard/OS */
export default function OtpInput({ value, onChange, onComplete, length = 6, disabled, invalid, autoFocus, label = "Verification code", className }: Props) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const focus = (i: number) => refs.current[Math.min(Math.max(i, 0), length - 1)]?.focus();

  const commit = (next: string) => {
    onChange(next);
    if (next.length === length) onComplete?.(next);
  };

  /** Mengisi mulai dari kotak `from`; berlaku untuk ketikan, tempel, dan autofill (yang mengirim seluruh kode ke satu kotak) */
  const fill = (from: number, raw: string) => {
    const digits = raw.replace(/\D/g, "");
    if (!digits) return;
    const next = (value.slice(0, from) + digits).slice(0, length);
    commit(next);
    focus(next.length >= length ? length - 1 : next.length);
  };

  const onKeyDown = (i: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace") {
      e.preventDefault();
      if (value[i]) onChange(value.slice(0, i) + value.slice(i + 1));
      else if (i > 0) {
        onChange(value.slice(0, i - 1) + value.slice(i));
        focus(i - 1);
      }
    } else if (e.key === "ArrowLeft") focus(i - 1);
    else if (e.key === "ArrowRight") focus(i + 1);
  };

  const onPaste = (i: number, e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    fill(i, e.clipboardData.getData("text"));
  };

  return (
    <div role="group" aria-label={label} data-midone="otp" className={cn("flex gap-2 sm:gap-3", className)}>
      {Array.from({ length }, (_, i) => (
        <input
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          value={value[i] ?? ""}
          inputMode="numeric"
          pattern="[0-9]*"
          autoComplete={i === 0 ? "one-time-code" : "off"}
          autoFocus={autoFocus && i === 0}
          disabled={disabled}
          aria-label={`${label}, digit ${i + 1}`}
          aria-invalid={invalid || undefined}
          onFocus={(e) => e.target.select()}
          onChange={(e) => fill(i, e.target.value)}
          onKeyDown={(e) => onKeyDown(i, e)}
          onPaste={(e) => onPaste(i, e)}
          className={cn(CONTROL, "h-12 min-w-0 flex-1 px-0 text-center text-xl font-medium", invalid && "border-danger")}
        />
      ))}
    </div>
  );
}
