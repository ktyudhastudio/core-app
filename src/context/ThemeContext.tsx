import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { COLOR_THEMES, LAYOUTS, SKINS, type ColorTheme, type Layout, type Skin } from "@constants/theme";

interface Appearance {
  skin: Skin;
  layout: Layout;
  colorTheme: ColorTheme;
  dark: boolean;
}

interface ThemeContextType extends Appearance {
  set: (patch: Partial<Appearance>) => void;
  skinLabel: string;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const read = (key: string) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};

const pick = <T extends { value: string }>(list: readonly T[], saved: string | null, fallback: T["value"]) =>
  (list.find((item) => item.value === saved)?.value ?? fallback) as T["value"];

const getInitial = (): Appearance => {
  const dark = read("theme-dark");

  return {
    skin: pick(SKINS, read("theme-skin"), "enigma"),
    layout: pick(LAYOUTS, read("theme-layout"), "top"),
    colorTheme: pick(COLOR_THEMES, read("theme-color"), "default"),
    dark: dark === null ? matchMedia("(prefers-color-scheme: dark)").matches : dark === "1",
  };
};

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [appearance, setAppearance] = useState<Appearance>(getInitial);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", appearance.dark);
    root.dataset.skin = appearance.skin;
    root.dataset.theme = appearance.colorTheme;

    try {
      localStorage.setItem("theme-dark", appearance.dark ? "1" : "0");
      localStorage.setItem("theme-skin", appearance.skin);
      localStorage.setItem("theme-layout", appearance.layout);
      localStorage.setItem("theme-color", appearance.colorTheme);
    } catch {
      /* penyimpanan tidak tersedia */
    }
  }, [appearance]);

  const value = useMemo<ThemeContextType>(
    () => ({
      ...appearance,
      set: (patch) => setAppearance((prev) => ({ ...prev, ...patch })),
      skinLabel: SKINS.find((s) => s.value === appearance.skin)!.label,
    }),
    [appearance],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used within a ThemeProvider");

  return context;
}
