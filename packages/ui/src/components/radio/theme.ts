import { tv, type VariantProps } from "../../lib/tv";

export const radioControlVariants = tv({
  base: [
    "group relative inline-flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-full outline-none",
    "before:pointer-events-none before:absolute before:inset-0.5 before:rounded-full before:border before:border-solid before:border-edge-normal before:bg-container before:content-['']",
    "before:transition-colors before:duration-100 before:ease-pp-standard",
    "hover:before:border-primary",
    "data-checked:before:border-primary",
    "aria-disabled:cursor-not-allowed aria-disabled:before:border-edge-normal aria-disabled:before:bg-fill-normal aria-disabled:hover:before:border-edge-normal",
    "aria-disabled:data-checked:before:border-primary-bg aria-disabled:data-checked:before:bg-container aria-disabled:data-checked:hover:before:border-primary-bg",
  ],
  variants: {
    focusRing: {
      true: "focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-container",
      false: "",
    },
  },
  defaultVariants: {
    focusRing: true,
  },
});

export const radioGroupVariants = tv({
  base: "flex",
  variants: {
    orientation: {
      horizontal: "flex-row flex-wrap items-center",
      vertical: "flex-col items-start",
    },
    gap: {
      "24": "",
      "40": "",
    },
  },
  compoundVariants: [
    { orientation: "horizontal", gap: "24", class: "gap-x-6 gap-y-3" },
    { orientation: "horizontal", gap: "40", class: "gap-x-10 gap-y-3" },
    { orientation: "vertical", class: "gap-3" },
  ],
  defaultVariants: {
    orientation: "horizontal",
    gap: "24",
  },
});

export const radioCardVariants = tv({
  base: [
    "flex w-full cursor-pointer items-center gap-3 rounded-pp-md border border-solid border-edge-normal bg-container px-4 py-3 text-left text-pp-md font-normal text-main outline-none",
    "transition-colors duration-100 ease-pp-standard",
    "hover:border-primary",
    "has-focus-visible:ring-2 has-focus-visible:ring-focus has-focus-visible:ring-offset-2 has-focus-visible:ring-offset-container",
    "has-aria-disabled:cursor-not-allowed has-aria-disabled:border-edge-normal has-aria-disabled:bg-fill-disable has-aria-disabled:text-disable has-aria-disabled:hover:border-edge-normal",
  ],
  variants: {
    tone: {
      neutral:
        "has-data-checked:not-has-aria-disabled:border-primary has-data-checked:not-has-aria-disabled:bg-fill-normal",
      tint: "has-data-checked:not-has-aria-disabled:border-primary has-data-checked:not-has-aria-disabled:bg-primary-bg",
    },
  },
  defaultVariants: {
    tone: "neutral",
  },
});

export type RadioGroupVariants = VariantProps<typeof radioGroupVariants>;
export type RadioCardVariants = VariantProps<typeof radioCardVariants>;
