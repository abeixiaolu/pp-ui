import { tv, type VariantProps } from "../../lib/tv";

export const tabsListVariants = tv({
  base: "relative inline-flex shrink-0 items-center outline-none select-none",
  variants: {
    variant: {
      pill: "gap-0.5",
      line: "gap-1",
    },
    orientation: {
      horizontal: "flex-row",
      vertical: "flex-col items-stretch",
    },
  },
  compoundVariants: [
    {
      variant: "line",
      orientation: "horizontal",
      class: "border-b border-solid border-separate-line",
    },
    {
      variant: "line",
      orientation: "vertical",
      class: "border-r border-solid border-separate-line",
    },
  ],
  defaultVariants: {
    variant: "pill",
    orientation: "horizontal",
  },
});

export const tabsTriggerVariants = tv({
  base: [
    "relative z-2 inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-pp-xs font-normal text-normal outline-none select-none",
    "transition-colors duration-100 ease-pp-standard",
    "hover:text-main data-active:font-medium",
    "focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-1 focus-visible:ring-offset-container",
    "data-disabled:cursor-not-allowed data-disabled:text-disable data-disabled:hover:text-disable",
  ],
  variants: {
    variant: {
      pill: "data-active:text-main",
      line: "data-active:text-primary hover:data-active:text-primary",
    },
    size: {
      lg: "h-9 px-3.5 text-pp-lg",
      md: "h-8 px-3 text-pp-md",
      sm: "h-7 px-2.5 text-pp-sm",
    },
    orientation: {
      horizontal: "",
      vertical: "w-full justify-start",
    },
  },
  defaultVariants: {
    variant: "pill",
    size: "md",
    orientation: "horizontal",
  },
});

export const tabsIndicatorVariants = tv({
  base: "pointer-events-none absolute z-1 transition-[transform,translate,width,height,left,top] duration-(--pp-duration-enter-normal,160ms) ease-pp-spring-moderate motion-reduce:transition-none",
  variants: {
    variant: {
      pill: "top-0 left-0 h-(--active-tab-height) w-(--active-tab-width) translate-x-(--active-tab-left) translate-y-(--active-tab-top) rounded-pp-xs bg-fill-normal",
      line: "bg-primary",
    },
    orientation: {
      horizontal: "",
      vertical: "",
    },
  },
  compoundVariants: [
    {
      variant: "line",
      orientation: "horizontal",
      class: "bottom-0 left-0 h-0.5 w-(--active-tab-width) translate-x-(--active-tab-left)",
    },
    {
      variant: "line",
      orientation: "vertical",
      class: "top-0 right-0 h-(--active-tab-height) w-0.5 translate-y-(--active-tab-top)",
    },
  ],
  defaultVariants: {
    variant: "pill",
    orientation: "horizontal",
  },
});

export type TabsListVariants = VariantProps<typeof tabsListVariants>;
export type TabsTriggerVariants = VariantProps<typeof tabsTriggerVariants>;
