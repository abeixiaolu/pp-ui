import { tv, type VariantProps } from "../../lib/tv";

export const textareaVariants = tv({
  base: "w-full rounded-pp-sm border border-pp-border-normal bg-pp-bg-container px-3 py-2 text-pp-md text-pp-text-main placeholder:text-pp-text-assist transition-[border-color,box-shadow] duration-150 ease-pp-spring-fast focus-visible:border-pp-primary focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-pp-focus-ring/25 disabled:cursor-not-allowed disabled:bg-pp-fill-disable disabled:text-pp-text-disable aria-invalid:border-pp-error",
  variants: {
    size: {
      sm: "min-h-18 px-2.5 py-1.5 text-pp-sm",
      md: "min-h-24 px-3 py-2 text-pp-md",
      lg: "min-h-32 px-3.5 py-2.5 text-pp-lg",
    },
    resize: {
      none: "resize-none",
      vertical: "resize-y",
      both: "resize",
    },
  },
  defaultVariants: {
    size: "md",
    resize: "vertical",
  },
});

export type TextareaVariants = VariantProps<typeof textareaVariants>;
