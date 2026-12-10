import { tv } from "../../lib/tv";

export type PopoverSlot = "popup" | "title" | "description";

export const popoverVariants = tv({
  slots: {
    popup: "border border-edge-normal p-4 text-main outline-none",
    title: "text-pp-title font-semibold text-main",
    description: "mt-1 text-pp-sm text-normal",
  },
});
