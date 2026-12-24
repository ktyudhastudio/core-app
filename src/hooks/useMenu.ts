import { useMemo } from "react";
import { MENU, filterMenu } from "@constants/menu";
import useCan from "./useCan";

/** Menu yang boleh dilihat pengguna saat ini */
export default function useMenu() {
  const can = useCan();

  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => filterMenu(MENU, can), [can]);
}
