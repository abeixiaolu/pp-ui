import { tv, type VariantProps } from "../../lib/tv";

export type CheckboxSlot = "root" | "control" | "indicator" | "label" | "group";

export const checkboxVariants = tv({
  slots: {
    root: "inline-flex items-center gap-2 select-none cursor-pointer data-disabled:cursor-not-allowed data-disabled:opacity-50",
    control:
      "relative inline-flex shrink-0 items-center justify-center rounded-pp-xs border border-pp-border-main bg-pp-bg-container text-pp-text-on-primary transition-[background-color,border-color,box-shadow] duration-150 ease-pp-spring-fast focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pp-focus-ring data-checked:border-pp-primary data-checked:bg-pp-primary data-indeterminate:border-pp-primary data-indeterminate:bg-pp-primary",
    indicator: "flex items-center justify-center",
    label: "text-pp-md text-pp-text-main",
    group: "flex flex-col gap-2",
  },
  variants: {
    size: {
      sm: {
        control: "size-4",
        label: "text-pp-sm",
      },
      md: {
        control: "size-4.5",
        label: "text-pp-md",
      },
      lg: {
        control: "size-5",
        label: "text-pp-lg",
      },
    },
  },
  defaultVariants: {
    size: "md",
  },
});

export type CheckboxVariants = VariantProps<typeof checkboxVariants>;
