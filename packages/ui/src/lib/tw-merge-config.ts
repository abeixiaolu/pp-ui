export const twMergeConfig = {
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
} as const;
