import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [
        {
          text: ["pp-lg", "pp-md", "pp-sm", "pp-title", "pp-subtitle", "pp-body-compact"],
        },
      ],
      rounded: [
        {
          rounded: ["pp-xs", "pp-sm", "pp-md", "pp-lg", "pp-xl", "pp-full"],
        },
      ],
      shadow: [
        {
          shadow: ["pp-xs", "pp-sm", "pp-md", "pp-lg"],
        },
      ],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
