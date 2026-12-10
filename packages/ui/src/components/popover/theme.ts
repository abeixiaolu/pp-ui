import { tv } from "../../lib/tv";

export type PopoverSlot = "popup" | "title" | "description";

export const popoverVariants = tv({
  slots: {
    popup:
      "rounded-pp-lg border border-pp-border-disable bg-pp-bg-elevated p-4 text-pp-text-main shadow-pp-lg outline-none",
    title: "text-pp-title font-semibold text-pp-text-main",
    description: "mt-1 text-pp-sm text-pp-text-normal",
  },
});
