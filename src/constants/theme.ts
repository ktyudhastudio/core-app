export const SKINS = [
  { value: "rubick", label: "Rubick" },
  { value: "icewall", label: "Icewall" },
  { value: "tinker", label: "Tinker" },
  { value: "enigma", label: "Enigma" },
] as const;

export const LAYOUTS = [
  { value: "side", label: "Side menu" },
  { value: "top", label: "Top menu" },
] as const;

/** Warna tema; swatch = warna primary mode terang */
export const COLOR_THEMES = [
  { value: "default", label: "Default", swatch: "oklch(37.9% 0.146 265.522)" },
  { value: "midnight", label: "Midnight", swatch: "oklch(28.2% 0.091 267.935)" },
  { value: "sky", label: "Sky", swatch: "oklch(44.3% 0.11 240.79)" },
  { value: "cyan", label: "Cyan", swatch: "oklch(45% 0.085 224.283)" },
  { value: "indigo", label: "Indigo", swatch: "oklch(35.9% 0.144 278.697)" },
  { value: "graphite", label: "Graphite", swatch: "oklch(21% 0.034 264.665)" },
] as const;

export type Skin = (typeof SKINS)[number]["value"];
export type Layout = (typeof LAYOUTS)[number]["value"];
export type ColorTheme = (typeof COLOR_THEMES)[number]["value"];
