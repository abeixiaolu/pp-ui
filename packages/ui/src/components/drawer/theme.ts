import { tv, type VariantProps } from "../../lib/tv";

export type DrawerSlot =
  | "backdrop"
  | "popup"
  | "header"
  | "title"
  | "description"
  | "body"
  | "footer";

export const drawerVariants = tv({
  slots: {
    backdrop:
      "fixed inset-0 z-(--pp-z-overlay) bg-pp-bg-mask transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0",
    popup:
      "fixed inset-y-0 z-(--pp-z-modal) flex w-full max-w-md flex-col bg-pp-bg-elevated text-pp-text-main shadow-pp-xl outline-none transition-transform duration-240 ease-pp-spring-moderate motion-reduce:transition-opacity",
    header: "flex flex-col gap-1 border-b border-pp-separate-line px-6 py-4",
    title: "text-pp-title font-semibold text-pp-text-main",
    description: "text-pp-sm text-pp-text-assist",
    body: "flex-1 overflow-y-auto px-6 py-4",
    footer: "flex items-center justify-end gap-2 border-t border-pp-separate-line px-6 py-4",
  },
  variants: {
    placement: {
      right: {
        popup:
          "right-0 rounded-l-pp-xl border-l border-pp-border-disable data-ending-style:translate-x-full data-starting-style:translate-x-full",
      },
      left: {
        popup:
          "left-0 rounded-r-pp-xl border-r border-pp-border-disable data-ending-style:-translate-x-full data-starting-style:-translate-x-full",
      },
    },
  },
  defaultVariants: {
    placement: "right",
  },
});

export type DrawerVariants = VariantProps<typeof drawerVariants>;
