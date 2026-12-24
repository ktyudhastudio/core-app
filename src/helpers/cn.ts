import { extendTailwindMerge } from "tailwind-merge";

/** tailwind-merge yang mengenal token radius & shadow Midone */
const merge = extendTailwindMerge({
  extend: {
    theme: {
      radius: ["item", "control", "box"],
      shadow: ["control", "box", "popup", "raised", "pressed"],
    },
  },
});

export const cn = (...classes: Array<string | false | null | undefined>) => merge(classes.filter(Boolean).join(" "));
