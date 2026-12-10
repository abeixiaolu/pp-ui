import { tv, type VariantProps } from "../../lib/tv";

export type CheckboxSlot = "root" | "control" | "indicator" | "label" | "group";

export const checkboxVariants = tv({
  slots: {
    root: "group inline-flex cursor-pointer items-center gap-2 select-none has-data-disabled:cursor-not-allowed has-data-disabled:opacity-50",
    control: [
      "relative inline-flex shrink-0 items-center justify-center rounded-pp-xs border border-solid border-edge-normal bg-container text-on-primary outline-none",
      "transition-[background-color,border-color,box-shadow] duration-100 ease-pp-standard",
      "hover:border-primary",
      "focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-container",
      "data-checked:border-primary data-checked:bg-primary data-checked:hover:border-primary-hover data-checked:hover:bg-primary-hover",
      "data-indeterminate:border-primary data-indeterminate:bg-primary",
      "data-disabled:cursor-not-allowed data-disabled:border-edge-normal data-disabled:bg-fill-disable data-disabled:hover:border-edge-normal",
      "data-disabled:data-checked:border-primary-bg data-disabled:data-checked:bg-primary-bg",
    ],
    indicator: [
      "flex items-center justify-center",
      "transition-[opacity,transform,scale] duration-(--pp-duration-enter-fast,120ms) ease-pp-spring-fast",
      "starting:scale-75 starting:opacity-0",
      "data-ending-style:scale-75 data-ending-style:opacity-0 data-ending-style:duration-(--pp-duration-exit-fast,90ms)",
      "motion-reduce:scale-100 motion-reduce:starting:scale-100 motion-reduce:data-ending-style:scale-100",
    ],
    label: "text-main",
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
