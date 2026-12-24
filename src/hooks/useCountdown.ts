import { useEffect, useState } from "react";

/** Detik tersisa menuju `until` (ms epoch); 0 bila sudah lewat. */
export default function useCountdown(until: number) {
  const left = () => Math.max(0, Math.ceil((until - Date.now()) / 1000));
  const [seconds, setSeconds] = useState(left);

  useEffect(() => {
    setSeconds(left());
    const id = setInterval(() => {
      const next = left();
      setSeconds(next);
      if (next === 0) clearInterval(id);
    }, 1000);

    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [until]);

  return seconds;
}
