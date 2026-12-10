import { tv } from "tailwind-variants";

export const pickerOptionVariants = tv({
  base: [
    "group/option relative z-10 flex w-full cursor-pointer select-none items-center justify-between gap-2 px-3 text-pp-md outline-none",
    "transition-colors duration-(--pp-duration-enter-fast,120ms) ease-(--pp-ease-spring-fast,cubic-bezier(0.2,0,0,1))",
    "motion-reduce:transition-opacity",
    "data-disabled:cursor-not-allowed data-disabled:opacity-40",
    "not-data-disabled:data-highlighted:text-on-primary-container",
    "data-selected:text-primary",
    "[&_.pp-check-draw]:stroke-dasharray-1 [&_.pp-check-draw]:stroke-dashoffset-1",
    "[&_.pp-check-draw]:transition-[stroke-dashoffset] [&_.pp-check-draw]:duration-(--pp-duration-enter-fast,120ms)",
    "[&_.pp-check-draw]:ease-(--pp-ease-spring-fast,cubic-bezier(0.2,0,0,1))",
    "[&_.pp-check-draw]:motion-reduce:transition-opacity",
    "data-selected:[&_.pp-check-draw]:stroke-dashoffset-0",
  ],
  variants: {
    size: {
      sm: "h-7 min-h-7",
      md: "h-9 min-h-9",
      lg: "h-11 min-h-11",
    },
  },
});
