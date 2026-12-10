import { tv } from "../../lib/tv";

export const switchVariants = tv({
  base: [
    "group relative inline-flex shrink-0 cursor-pointer rounded-full outline-none",
    "transition-colors duration-100 ease-pp-standard",
    "bg-fill-hover hover:bg-fill-active",
    "data-checked:bg-primary data-checked:hover:bg-primary-hover",
    "data-disabled:cursor-not-allowed data-disabled:bg-fill-normal data-disabled:hover:bg-fill-normal",
    "data-disabled:data-checked:bg-primary-bg data-disabled:data-checked:hover:bg-primary-bg",
    "focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-container",
  ],
  variants: {
    size: {
      md: "h-[22px] w-11",
      sm: "h-4 w-8",
    },
  },
  defaultVariants: {
    size: "md",
  },
});

export const thumbVariants = tv({
  base: [
    "absolute rounded-full bg-container shadow-pp-sm",
    "transition-[transform,translate,width] duration-(--pp-duration-enter-normal,160ms) ease-(--pp-ease-spring-moderate,cubic-bezier(0.23,1,0.32,1))",
    "motion-reduce:transition-none",
    "data-disabled:shadow-none",
  ],
  variants: {
    size: {
      md: [
        "top-0.5 left-0.5 size-[18px] data-checked:translate-x-[22px]",
        "motion-safe:not-data-disabled:group-hover:w-[20px] motion-safe:not-data-disabled:data-checked:group-hover:translate-x-[20px]",
        "motion-safe:not-data-disabled:group-active:w-[22px] motion-safe:not-data-disabled:data-checked:group-active:translate-x-[18px]",
      ],
      sm: [
        "top-[1.5px] left-[1.5px] size-[13px] data-checked:translate-x-4",
        "motion-safe:not-data-disabled:group-hover:w-[14.5px] motion-safe:not-data-disabled:data-checked:group-hover:translate-x-[14.5px]",
        "motion-safe:not-data-disabled:group-active:w-[16px] motion-safe:not-data-disabled:data-checked:group-active:translate-x-[13px]",
      ],
    },
  },
  defaultVariants: {
    size: "md",
  },
});
