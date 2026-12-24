import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";

/** Menandai apakah masih ada isi di atas/bawah area gulir (untuk gradasi tepi) */
export default function useScrollEdges() {
  const node = useRef<HTMLDivElement | null>(null);
  const observer = useRef<ResizeObserver | undefined>(undefined);
  const [more, setMore] = useState({ above: false, below: false });

  const measure = useCallback(() => {
    const el = node.current;
    if (!el) return;
    const next = { above: el.scrollTop > 0, below: el.scrollTop + el.clientHeight < el.scrollHeight - 1 };
    setMore((prev) => (prev.above === next.above && prev.below === next.below ? prev : next));
  }, []);

  const ref = useCallback(
    (el: HTMLDivElement | null) => {
      observer.current?.disconnect();
      node.current = el;
      if (!el) return;
      measure();
      observer.current = new ResizeObserver(measure);
      observer.current.observe(el);
      if (el.firstElementChild) observer.current.observe(el.firstElementChild);
    },
    [measure],
  );

  useEffect(() => () => observer.current?.disconnect(), []);

  return { ref, node, more, measure };
}

/** Seperti useScrollEdges, tetapi tepi yang terpotong dipudarkan lewat mask */
export function useScrollMask(size = 30) {
  const edges = useScrollEdges();
  const style: CSSProperties = {
    maskImage: `linear-gradient(to bottom, ${edges.more.above ? `transparent, black ${size}px` : "black, black"}, ${edges.more.below ? `black calc(100% - ${size}px), transparent` : "black"})`,
  };

  return { ...edges, style };
}
