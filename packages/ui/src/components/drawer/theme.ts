import { tv, type VariantProps } from "../../lib/tv";

export type DrawerSlot =
  | "backdrop"
  | "popup"
  | "header"
  | "title"
  | "description"
  | "close"
  | "body"
  | "footer";

export type DrawerSide = "right" | "left" | "top" | "bottom";
export type DrawerSize = "sm" | "md" | "lg" | "xl";

export const drawerVariants = tv({
  slots: {
    backdrop:
      "fixed inset-0 z-(--pp-z-overlay) bg-mask transition-opacity duration-(--pp-duration-enter-normal,200ms) data-ending-style:duration-(--pp-duration-exit-normal,140ms) data-ending-style:opacity-0 data-starting-style:opacity-0",
    popup:
      "fixed z-(--pp-z-modal) flex flex-col text-main outline-none transition-transform duration-(--pp-duration-enter-slow,240ms) ease-pp-spring-moderate data-ending-style:duration-(--pp-duration-exit-normal,140ms) motion-reduce:transition-opacity motion-reduce:data-starting-style:translate-x-0 motion-reduce:data-starting-style:translate-y-0 motion-reduce:data-ending-style:translate-x-0 motion-reduce:data-ending-style:translate-y-0",
    header: "relative flex flex-col gap-1 border-b border-separate-line px-6 py-4 pr-12",
    title: "text-pp-title font-semibold text-main",
    description: "text-pp-sm text-assist",
    close:
      "absolute top-4 right-4 inline-flex size-8 items-center justify-center rounded-pp-sm text-assist transition-colors hover:bg-fill-hover hover:text-main focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus",
    body: "flex-1 overflow-y-auto px-6 py-4",
    footer: "flex items-center justify-end gap-2 border-t border-separate-line px-6 py-4",
  },
  variants: {
    side: {
      right: {
        popup:
          "inset-y-0 right-0 w-full border-l border-edge-normal data-ending-style:translate-x-full data-starting-style:translate-x-full",
      },
      left: {
        popup:
          "inset-y-0 left-0 w-full border-r border-edge-normal data-ending-style:-translate-x-full data-starting-style:-translate-x-full",
      },
      top: {
        popup:
          "inset-x-0 top-0 w-full border-b border-edge-normal data-ending-style:-translate-y-full data-starting-style:-translate-y-full",
      },
      bottom: {
        popup:
          "inset-x-0 bottom-0 w-full border-t border-edge-normal data-ending-style:translate-y-full data-starting-style:translate-y-full",
      },
    },
    size: {
      sm: {},
      md: {},
      lg: {},
      xl: {},
    },
    sharp: {
      true: {
        popup: "rounded-none",
      },
      false: {},
    },
  },
  compoundVariants: [
    { side: ["right", "left"], size: "sm", class: { popup: "max-w-xs" } },
    { side: ["right", "left"], size: "md", class: { popup: "max-w-md" } },
    { side: ["right", "left"], size: "lg", class: { popup: "max-w-lg" } },
    { side: ["right", "left"], size: "xl", class: { popup: "max-w-2xl" } },
    { side: ["top", "bottom"], size: "sm", class: { popup: "max-h-64" } },
    { side: ["top", "bottom"], size: "md", class: { popup: "max-h-96" } },
    { side: ["top", "bottom"], size: "lg", class: { popup: "max-h-128" } },
    { side: ["top", "bottom"], size: "xl", class: { popup: "max-h-160" } },
    { side: "right", sharp: false, class: { popup: "rounded-l-pp-xl" } },
    { side: "left", sharp: false, class: { popup: "rounded-r-pp-xl" } },
    { side: "top", sharp: false, class: { popup: "rounded-b-pp-xl" } },
    { side: "bottom", sharp: false, class: { popup: "rounded-t-pp-xl" } },
  ],
  defaultVariants: {
    side: "right",
    size: "md",
    sharp: false,
  },
});

export type DrawerVariants = VariantProps<typeof drawerVariants>;
