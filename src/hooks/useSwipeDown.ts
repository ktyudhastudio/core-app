import { useRef, useState, type PointerEvent } from "react";

/** Geser ke bawah pada pegangan untuk menutup panel (bottom sheet) */
export default function useSwipeDown(onClose: () => void, threshold = 90) {
  const start = useRef<number | null>(null);
  const [offset, setOffset] = useState(0);

  const handle = {
    onPointerDown: (e: PointerEvent<HTMLElement>) => {
      start.current = e.clientY;
      e.currentTarget.setPointerCapture(e.pointerId);
    },
    onPointerMove: (e: PointerEvent<HTMLElement>) => {
      if (start.current !== null) setOffset(Math.max(0, e.clientY - start.current));
    },
    onPointerUp: () => {
      const close = offset > threshold;
      start.current = null;
      setOffset(0);
      if (close) onClose();
    },
    onPointerCancel: () => {
      start.current = null;
      setOffset(0);
    },
  };

  const style = offset ? { transform: `translateY(${offset}px)`, transition: "none" } : { transition: "transform 0.2s" };

  return { handle, style, dragging: offset > 0 };
}
