import { useEffect, useState, useSyncExternalStore, type ComponentProps } from "react";
import type { Options } from "@dicebear/notionists";
import { cn } from "@helpers/cn";

/** Rambut pendek bergaya laki-laki (varian Notionists), agar semua profil seragam */
const HAIR = [1, 5, 6, 7, 9, 12, 13, 15, 16, 18, 19, 21, 22, 24, 25, 31, 33, 34, 35, 38, 44, 49, 52, 54, 55, 56, 60].map((n) => `variant${String(n).padStart(2, "0")}`) as NonNullable<Options["hair"]>;

const BACKGROUNDS = ["e2e8f0", "dbeafe", "e0e7ff"];
const generated = new Map<string, string>();
const listeners = new Set<() => void>();
let dicebear: Promise<[typeof import("@dicebear/core"), typeof import("@dicebear/notionists")]> | undefined;

/** Ilustrasi Notionists laki-laki dibuat dari nama (dimuat saat dibutuhkan) */
function generate(name: string) {
  if (generated.has(name)) return;
  generated.set(name, "");
  dicebear ??= Promise.all([import("@dicebear/core"), import("@dicebear/notionists")]);
  dicebear
    .then(([{ createAvatar }, notionists]) => {
      generated.set(name, createAvatar(notionists, { seed: name, hair: HAIR, beardProbability: 30, backgroundColor: BACKGROUNDS }).toDataUri());
      listeners.forEach((listener) => listener());
    })
    .catch(() => generated.delete(name));
}

/** URL ilustrasi untuk nama; yang belum siap dikembalikan kosong lalu dibuat di latar */
export function avatarUrl(name: string) {
  generate(name);

  return generated.get(name) ?? "";
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);

  return () => listeners.delete(listener);
};

const SIZE = { sm: "size-9 rounded-item text-xs", md: "size-14 rounded-control text-sm", lg: "size-20 rounded-box text-lg" };

interface Props extends Omit<ComponentProps<"div">, "children"> {
  name: string;
  /** gambar khusus; default ilustrasi dari nama */
  src?: string;
  size?: keyof typeof SIZE;
  bordered?: boolean;
}

export default function Avatar({ name, src, size = "md", bordered = true, className, ...props }: Props) {
  const needsArt = !src;
  const art = useSyncExternalStore(subscribe, () => (needsArt ? generated.get(name) : undefined));
  const url = src ?? art;

  useEffect(() => {
    if (needsArt) generate(name);
  }, [needsArt, name]);
  const [failed, setFailed] = useState<string>();

  return (
    <div
      data-midone="avatar"
      className={cn(
        "relative flex shrink-0 items-center justify-center overflow-hidden bg-muted",
        SIZE[size],
        bordered && "ring-1 ring-border ring-offset-2 ring-offset-card",
        className,
      )}
      {...props}
    >
      {url && failed !== url && <img src={url} alt={name} onError={() => setFailed(url)} className="absolute inset-0 size-full object-cover" />}
    </div>
  );
}
