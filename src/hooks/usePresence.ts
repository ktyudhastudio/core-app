import { useEffect, useState } from "react";

/** Menahan elemen tetap ter-mount selama animasi keluar */
export default function usePresence(open: boolean, duration = 150) {
  const [mounted, setMounted] = useState(open);

  useEffect(() => {
    if (open) return setMounted(true);
    const timer = setTimeout(() => setMounted(false), duration);

    return () => clearTimeout(timer);
  }, [open, duration]);

  return { mounted: open || mounted, state: open ? ("open" as const) : ("closed" as const) };
}
