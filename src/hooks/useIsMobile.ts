import { useSyncExternalStore } from "react";

const QUERY = "(max-width: 767px)";

const subscribe = (notify: () => void) => {
  const media = matchMedia(QUERY);
  media.addEventListener("change", notify);

  return () => media.removeEventListener("change", notify);
};

/** Layar sempit (di bawah breakpoint md) */
export default function useIsMobile() {
  return useSyncExternalStore(subscribe, () => matchMedia(QUERY).matches, () => false);
}
