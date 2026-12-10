import { tv } from "../../lib/tv";

export type DropdownMenuSlot = "popup" | "item" | "separator" | "label";

export const dropdownMenuVariants = tv({
  slots: {
    popup:
      "min-w-44 rounded-pp-lg border border-pp-border-disable bg-pp-bg-elevated p-1.5 text-pp-text-main shadow-pp-lg outline-none",
    item: "flex cursor-pointer items-center gap-2 rounded-pp-xs px-2.5 py-1.5 text-pp-md text-pp-text-main outline-none select-none transition-colors data-highlighted:bg-pp-fill-hover data-disabled:pointer-events-none data-disabled:text-pp-text-disable",
    separator: "my-1 h-px bg-pp-separate-line",
    label: "px-2.5 py-1 text-pp-sm font-medium text-pp-text-assist",
  },
});
