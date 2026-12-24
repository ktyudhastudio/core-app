import { useLocation, useMatches } from "react-router-dom";
import type { Crumb } from "@components/ui/Breadcrumb";
import config from "@constants/config";
import { breadcrumbFor } from "@constants/menu";

/** Jejak halaman aktif: akar + jalur menu (atau judul route di luar menu) */
export function useCrumbs(): Crumb[] {
  const { pathname } = useLocation();
  const matches = useMatches();
  const trail = breadcrumbFor(pathname);
  const title = (matches.at(-1)?.handle as { title?: string } | undefined)?.title ?? "";

  return [{ label: config.APP_NAME, href: "/" }, ...(trail.length ? trail : [{ label: title }])];
}

/** Breadcrumb di atas warna frame */
export const CRUMBS_ON_FRAME =
  "min-w-0 whitespace-nowrap text-frame-foreground/65 [&_a:hover]:text-frame-foreground [&_[aria-current=page]]:text-frame-foreground [&_button:hover]:bg-frame-foreground/10 [&_button:hover]:text-frame-foreground";
